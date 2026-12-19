from datetime import timedelta

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.db.models.deletion import ProtectedError
from django.utils import timezone
from django_filters import rest_framework as filters
from rest_framework import parsers, permissions, status, viewsets
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from catalog.models import Brand, Category, Product, ProductImage
from orders.models import Order

from .serializers import (
    AdminBrandSerializer,
    AdminCategorySerializer,
    AdminOrderSerializer,
    AdminProductImageSerializer,
    AdminProductSerializer,
)

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024


class AdminPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 200


class AdminMixin:
    authentication_classes = [TokenAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]
    pagination_class = AdminPagination


def _protected_response(what):
    return Response(
        {"detail": f"Энэ {what}-д холбогдсон бараа/захиалга байгаа тул устгах боломжгүй. Идэвхгүй болгоно уу."},
        status=status.HTTP_409_CONFLICT,
    )


# --- Auth --------------------------------------------------------------------


class LoginThrottle(AnonRateThrottle):
    rate = "10/min"


@api_view(["POST"])
@authentication_classes([])
@permission_classes([permissions.AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""
    user = authenticate(request, username=username, password=password)
    if user is None or not user.is_active or not user.is_staff:
        return Response({"detail": "Нэвтрэх нэр эсвэл нууц үг буруу байна."}, status=400)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": _user_payload(user)})


class MeView(AdminMixin, APIView):
    def get(self, request):
        return Response(_user_payload(request.user))


class LogoutView(AdminMixin, APIView):
    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def _user_payload(user):
    return {"id": user.pk, "username": user.get_username(), "name": user.get_full_name() or user.get_username()}


# --- Dashboard ---------------------------------------------------------------


class StatsView(AdminMixin, APIView):
    def get(self, request):
        today = timezone.localdate()
        since = timezone.now() - timedelta(days=30)
        orders = Order.objects.exclude(status=Order.Status.CANCELLED)
        paid = orders.filter(payment_status=Order.PaymentStatus.PAID)
        recent = Order.objects.annotate(item_count=Count("items")).order_by("-created_at")[:8]
        return Response({
            "orders_total": Order.objects.count(),
            "orders_new": Order.objects.filter(status=Order.Status.NEW).count(),
            "orders_today": Order.objects.filter(created_at__date=today).count(),
            "orders_unpaid": orders.filter(payment_status=Order.PaymentStatus.PENDING).count(),
            "revenue_30d": paid.filter(paid_at__gte=since).aggregate(s=Sum("total"))["s"] or 0,
            "revenue_total": paid.aggregate(s=Sum("total"))["s"] or 0,
            "products_total": Product.objects.count(),
            "products_active": Product.objects.filter(is_active=True).count(),
            "products_out_of_stock": Product.objects.filter(is_active=True, stock=0).count(),
            "categories_total": Category.objects.count(),
            "low_stock": AdminProductSerializer(
                Product.objects.filter(is_active=True, stock__lte=3).select_related("category", "brand")
                .order_by("stock", "name")[:8],
                many=True, context={"request": request},
            ).data,
            "recent_orders": AdminOrderSerializer(recent, many=True, context={"request": request}).data,
        })


# --- Catalog -----------------------------------------------------------------


class CategoryAdminViewSet(AdminMixin, viewsets.ModelViewSet):
    serializer_class = AdminCategorySerializer
    pagination_class = None
    search_fields = ("name", "slug")
    ordering_fields = ("sort_order", "name")

    def get_queryset(self):
        return Category.objects.annotate(product_count=Count("products")).order_by("sort_order", "name")

    def perform_create(self, serializer):
        _check_image(serializer.validated_data.get("image"))
        serializer.save()

    def perform_update(self, serializer):
        _check_image(serializer.validated_data.get("image"))
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError as exc:
            return _protected_response("ангилал")


class BrandAdminViewSet(AdminMixin, viewsets.ModelViewSet):
    serializer_class = AdminBrandSerializer
    pagination_class = None
    search_fields = ("name",)

    def get_queryset(self):
        return Brand.objects.annotate(product_count=Count("products")).order_by("name")


class ProductAdminFilter(filters.FilterSet):
    category = filters.NumberFilter(field_name="category_id")
    brand = filters.NumberFilter(field_name="brand_id")
    is_active = filters.BooleanFilter()
    is_featured = filters.BooleanFilter()
    stock = filters.ChoiceFilter(choices=(("out", "out"), ("low", "low"), ("in", "in")), method="filter_stock")

    class Meta:
        model = Product
        fields = ("category", "brand", "is_active", "is_featured", "stock")

    def filter_stock(self, qs, name, value):
        if value == "out":
            return qs.filter(stock=0)
        if value == "low":
            return qs.filter(stock__gt=0, stock__lte=3)
        return qs.filter(stock__gt=0)


class ProductAdminViewSet(AdminMixin, viewsets.ModelViewSet):
    serializer_class = AdminProductSerializer
    filterset_class = ProductAdminFilter
    search_fields = ("name", "sku", "oem_number", "compatible_models", "brand__name")
    ordering_fields = ("name", "price", "stock", "created_at", "updated_at")

    def get_queryset(self):
        return Product.objects.select_related("category", "brand").prefetch_related("images")

    def perform_create(self, serializer):
        _check_image(serializer.validated_data.get("image"))
        product = serializer.save()
        self._add_images(product, self.request.FILES.getlist("gallery"))

    def perform_update(self, serializer):
        _check_image(serializer.validated_data.get("image"))
        product = serializer.save()
        self._add_images(product, self.request.FILES.getlist("gallery"))

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError as exc:
            return _protected_response("бараа")

    @staticmethod
    def _add_images(product, files):
        for f in files:
            _check_image(f)
        start = (product.images.order_by("-sort_order").values_list("sort_order", flat=True).first() or 0) + 1
        for i, f in enumerate(files):
            ProductImage.objects.create(product=product, image=f, sort_order=start + i)

    @action(detail=True, methods=["post"], url_path="images")
    def upload_images(self, request, pk=None):
        product = self.get_object()
        files = request.FILES.getlist("images")
        if not files:
            return Response({"images": ["Зураг сонгоно уу."]}, status=400)
        self._add_images(product, files)
        product = self.get_queryset().get(pk=product.pk)
        return Response(self.get_serializer(product).data, status=201)

    @action(detail=True, methods=["delete"], url_path=r"images/(?P<image_id>\d+)")
    def delete_image(self, request, pk=None, image_id=None):
        product = self.get_object()
        deleted, _ = product.images.filter(pk=image_id).delete()
        if not deleted:
            return Response(status=404)
        return Response(status=204)

    @action(detail=True, methods=["post"], url_path="images/reorder")
    def reorder_images(self, request, pk=None):
        product = self.get_object()
        ids = [int(i) for i in request.data.get("order", []) if str(i).isdigit()]
        for index, image_id in enumerate(ids):
            product.images.filter(pk=image_id).update(sort_order=index)
        return Response(AdminProductImageSerializer(product.images.all(), many=True, context={"request": request}).data)


def _check_image(f):
    from rest_framework.exceptions import ValidationError

    if not f:
        return
    if getattr(f, "content_type", None) not in ALLOWED_IMAGE_TYPES:
        raise ValidationError({"image": ["Зөвхөн JPG, PNG, WEBP, GIF зураг оруулна уу."]})
    if f.size > MAX_IMAGE_BYTES:
        raise ValidationError({"image": ["Зургийн хэмжээ 10MB-с ихгүй байна."]})


# --- Orders ------------------------------------------------------------------


class OrderAdminFilter(filters.FilterSet):
    status = filters.CharFilter()
    payment_status = filters.CharFilter()
    payment_method = filters.CharFilter()
    date_from = filters.DateFilter(field_name="created_at", lookup_expr="date__gte")
    date_to = filters.DateFilter(field_name="created_at", lookup_expr="date__lte")

    class Meta:
        model = Order
        fields = ("status", "payment_status", "payment_method", "date_from", "date_to")


class OrderAdminViewSet(AdminMixin, viewsets.ModelViewSet):
    serializer_class = AdminOrderSerializer
    filterset_class = OrderAdminFilter
    search_fields = ("number", "customer_name", "phone", "email", "items__sku", "items__product_name")
    ordering_fields = ("created_at", "total", "number")

    def get_queryset(self):
        return (
            Order.objects.annotate(item_count=Count("items", distinct=True))
            .prefetch_related("items__product")
            .order_by("-created_at")
        )

    @transaction.atomic
    def perform_destroy(self, order):
        if order.status != Order.Status.CANCELLED:
            AdminOrderSerializer._release(order)
        order.delete()

