from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework import serializers

from catalog.models import Brand, Category, Product, ProductImage
from orders.models import Order, OrderItem

from .utils import unique_slug


class SlugMixin:
    """Fill an empty slug from the name (Cyrillic is transliterated)."""

    slug_source = "name"

    def validate(self, attrs):
        attrs = super().validate(attrs)
        slug = attrs.get("slug")
        if not slug and (self.instance is None or "slug" in attrs):
            source = attrs.get(self.slug_source) or getattr(self.instance, self.slug_source, "")
            max_length = self.Meta.model._meta.get_field("slug").max_length
            attrs["slug"] = unique_slug(self.Meta.model, source, self.instance, max_length)
        return attrs


class AdminCategorySerializer(SlugMixin, serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)
    slug = serializers.SlugField(required=False, allow_blank=True)
    image = serializers.ImageField(required=False, allow_null=True)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Category
        fields = (
            "id", "name", "slug", "description", "image", "sort_order", "is_active",
            "product_count", "remove_image",
        )

    def validate_slug(self, value):
        if value and Category.objects.exclude(pk=getattr(self.instance, "pk", None)).filter(slug=value).exists():
            raise serializers.ValidationError("Энэ URL нэр давхцаж байна.")
        return value

    def save(self, **kwargs):
        remove = self.validated_data.pop("remove_image", False)
        if remove and "image" not in self.validated_data:
            self.validated_data["image"] = None
        return super().save(**kwargs)


class AdminBrandSerializer(SlugMixin, serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True)
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Brand
        fields = ("id", "name", "slug", "product_count")

    def validate_slug(self, value):
        if value and Brand.objects.exclude(pk=getattr(self.instance, "pk", None)).filter(slug=value).exists():
            raise serializers.ValidationError("Энэ URL нэр давхцаж байна.")
        return value


class AdminProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "image", "sort_order")


class AdminProductSerializer(SlugMixin, serializers.ModelSerializer):
    slug = serializers.SlugField(max_length=255, required=False, allow_blank=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", default=None, read_only=True)
    images = AdminProductImageSerializer(many=True, read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)
    old_price = serializers.DecimalField(max_digits=12, decimal_places=0, required=False, allow_null=True)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Product
        fields = (
            "id", "name", "slug", "sku", "oem_number", "category", "category_name", "brand", "brand_name",
            "compatible_models", "description", "price", "old_price", "stock", "image", "images",
            "is_active", "is_featured", "created_at", "updated_at", "remove_image",
        )
        read_only_fields = ("created_at", "updated_at")

    def to_internal_value(self, data):
        # Multipart forms send "" for an empty optional number.
        if hasattr(data, "get") and data.get("old_price") == "":
            data = data.copy()
            data["old_price"] = None
        return super().to_internal_value(data)

    def validate_slug(self, value):
        if value and Product.objects.exclude(pk=getattr(self.instance, "pk", None)).filter(slug=value).exists():
            raise serializers.ValidationError("Энэ URL нэр давхцаж байна.")
        return value

    def save(self, **kwargs):
        remove = self.validated_data.pop("remove_image", False)
        if remove and "image" not in self.validated_data:
            self.validated_data["image"] = None
        return super().save(**kwargs)


# --- Orders ------------------------------------------------------------------


class AdminOrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=0, read_only=True)
    product_slug = serializers.CharField(source="product.slug", default=None, read_only=True)
    product_image = serializers.ImageField(source="product.image", default=None, read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id", "product", "product_slug", "product_image", "product_name", "sku",
            "unit_price", "quantity", "line_total",
        )


class OrderItemInput(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    quantity = serializers.IntegerField(min_value=1, max_value=9999)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=0, required=False, allow_null=True)


class AdminOrderSerializer(serializers.ModelSerializer):
    items = AdminOrderItemSerializer(many=True, read_only=True)
    item_inputs = OrderItemInput(many=True, write_only=True, required=False, source="items_input")
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    payment_status_display = serializers.CharField(source="get_payment_status_display", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Order
        fields = (
            "id", "number", "token", "customer_name", "phone", "email", "city", "address", "note",
            "payment_method", "payment_method_display", "status", "status_display",
            "payment_status", "payment_status_display", "paid_at",
            "subtotal", "delivery_fee", "total", "items", "item_inputs", "item_count",
            "qpay_invoice_id", "created_at", "updated_at",
        )
        read_only_fields = (
            "number", "token", "paid_at", "subtotal", "total", "qpay_invoice_id", "created_at", "updated_at",
        )

    def validate(self, attrs):
        if self.instance is None and not attrs.get("items_input"):
            raise serializers.ValidationError({"item_inputs": ["Дор хаяж нэг бараа нэмнэ үү."]})
        if "items_input" in attrs and not attrs["items_input"]:
            raise serializers.ValidationError({"item_inputs": ["Дор хаяж нэг бараа нэмнэ үү."]})
        return attrs

    @staticmethod
    def _holds_stock(status):
        """Cancelled orders give their items back to stock; every other status holds them."""
        return status != Order.Status.CANCELLED

    @staticmethod
    def _release(order):
        for item in order.items.filter(product__isnull=False):
            Product.objects.filter(pk=item.product_id).update(stock=F("stock") + item.quantity)

    @staticmethod
    def _deduct(needs):
        """needs: {product_id: quantity}. Checks stock first, then takes it."""
        products = {p.pk: p for p in Product.objects.select_for_update().filter(pk__in=needs)}
        errors = [
            f"{p.name}: үлдэгдэл {p.stock} ширхэг байна."
            for pk, p in products.items() if p.stock < needs[pk]
        ]
        if errors:
            raise serializers.ValidationError({"item_inputs": errors})
        for pk, qty in needs.items():
            Product.objects.filter(pk=pk).update(stock=F("stock") - qty)

    def _create_items(self, order, rows, deduct):
        merged = {}
        for row in rows:
            key = row["product"].pk
            if key in merged:
                merged[key]["quantity"] += row["quantity"]
            else:
                merged[key] = dict(row)
        if deduct:
            self._deduct({pk: row["quantity"] for pk, row in merged.items()})
        for row in merged.values():
            p = row["product"]
            price = row.get("unit_price")
            OrderItem.objects.create(
                order=order, product=p, product_name=p.name, sku=p.sku,
                unit_price=p.price if price is None else price, quantity=row["quantity"],
            )

    @staticmethod
    def _finish(order, old_payment_status):
        order.subtotal = sum((i.unit_price * i.quantity for i in order.items.all()), 0)
        order.total = order.subtotal + order.delivery_fee
        if order.payment_status == Order.PaymentStatus.PAID and old_payment_status != Order.PaymentStatus.PAID:
            order.paid_at = timezone.now()
        elif order.payment_status != Order.PaymentStatus.PAID:
            order.paid_at = None
        order.save(update_fields=["subtotal", "total", "paid_at", "updated_at"])

    @transaction.atomic
    def create(self, validated_data):
        rows = validated_data.pop("items_input")
        order = Order.objects.create(**validated_data)
        self._create_items(order, rows, deduct=self._holds_stock(order.status))
        self._finish(order, None)
        return order

    @transaction.atomic
    def update(self, order, validated_data):
        rows = validated_data.pop("items_input", None)
        old_payment = order.payment_status
        held_before = self._holds_stock(order.status)
        held_after = self._holds_stock(validated_data.get("status", order.status))

        if held_before and (rows is not None or not held_after):
            self._release(order)
        for key, value in validated_data.items():
            setattr(order, key, value)
        order.save()

        if rows is not None:
            order.items.all().delete()
            self._create_items(order, rows, deduct=held_after)
        elif held_after and not held_before:
            needs = {}
            for item in order.items.filter(product__isnull=False):
                needs[item.product_id] = needs.get(item.product_id, 0) + item.quantity
            self._deduct(needs)
        self._finish(order, old_payment)
        return order
