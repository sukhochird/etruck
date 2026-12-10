from django.contrib import admin, messages

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "product_name", "sku", "unit_price", "quantity")
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "number", "customer_name", "phone", "total", "payment_method",
        "payment_status", "status", "created_at",
    )
    list_filter = ("status", "payment_status", "payment_method", "created_at")
    search_fields = ("number", "customer_name", "phone", "email")
    list_editable = ("status",)
    readonly_fields = (
        "number", "token", "subtotal", "total", "paid_at", "created_at",
        "qpay_invoice_id",
    )
    exclude = ("qpay_qr_text", "qpay_qr_image", "qpay_urls")
    inlines = [OrderItemInline]
    actions = ["mark_paid"]

    @admin.action(description="Төлбөр төлөгдсөн гэж тэмдэглэх (дансны шилжүүлэг)")
    def mark_paid(self, request, queryset):
        for order in queryset:
            order.mark_paid()
        self.message_user(request, f"{queryset.count()} захиалга төлөгдсөн боллоо.", messages.SUCCESS)
