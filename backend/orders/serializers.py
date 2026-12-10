from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=0, read_only=True)
    product_slug = serializers.CharField(source="product.slug", default=None, read_only=True)

    class Meta:
        model = OrderItem
        fields = ("product_slug", "product_name", "sku", "unit_price", "quantity", "line_total")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    payment_status_display = serializers.CharField(source="get_payment_status_display", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)

    class Meta:
        model = Order
        fields = (
            "number", "token", "customer_name", "phone", "email", "city", "address", "note",
            "payment_method", "payment_method_display", "status", "status_display",
            "payment_status", "payment_status_display", "paid_at",
            "subtotal", "delivery_fee", "total", "items",
            "qpay_qr_text", "qpay_qr_image", "qpay_urls", "created_at",
        )
        read_only_fields = fields


class CartItemInput(serializers.Serializer):
    product = serializers.SlugField()
    quantity = serializers.IntegerField(min_value=1, max_value=999)


class OrderCreateSerializer(serializers.ModelSerializer):
    items = CartItemInput(many=True, write_only=True)

    class Meta:
        model = Order
        fields = ("customer_name", "phone", "email", "city", "address", "note", "payment_method", "items")

    def validate_phone(self, value):
        digits = "".join(c for c in value if c.isdigit())
        if len(digits) < 8:
            raise serializers.ValidationError("Утасны дугаар буруу байна.")
        return value

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Сагс хоосон байна.")
        merged = {}
        for item in items:
            merged[item["product"]] = merged.get(item["product"], 0) + item["quantity"]
        return [{"product": k, "quantity": v} for k, v in merged.items()]

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("items")
        slugs = [i["product"] for i in items]
        products = {
            p.slug: p
            for p in Product.objects.select_for_update().filter(slug__in=slugs, is_active=True)
        }
        errors = []
        for item in items:
            product = products.get(item["product"])
            if product is None:
                errors.append(f"'{item['product']}' бараа олдсонгүй.")
            elif product.stock < item["quantity"]:
                errors.append(f"{product.name}: үлдэгдэл {product.stock} ширхэг байна.")
        if errors:
            raise serializers.ValidationError({"items": errors})

        order = Order.objects.create(**validated_data)
        subtotal = 0
        for item in items:
            product = products[item["product"]]
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                sku=product.sku,
                unit_price=product.price,
                quantity=item["quantity"],
            )
            subtotal += product.price * item["quantity"]
            product.stock -= item["quantity"]
            product.save(update_fields=["stock"])
        order.subtotal = subtotal
        order.total = subtotal + order.delivery_fee
        order.save(update_fields=["subtotal", "total"])
        return order
