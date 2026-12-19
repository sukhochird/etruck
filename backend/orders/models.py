import uuid

from django.db import models
from django.utils import timezone


class Order(models.Model):
    class PaymentMethod(models.TextChoices):
        QPAY = "qpay", "QPay"
        BANK_TRANSFER = "bank_transfer", "Дансаар шилжүүлэх"

    class Status(models.TextChoices):
        NEW = "new", "Шинэ"
        CONFIRMED = "confirmed", "Баталгаажсан"
        SHIPPED = "shipped", "Хүргэлтэнд гарсан"
        DELIVERED = "delivered", "Хүргэгдсэн"
        CANCELLED = "cancelled", "Цуцлагдсан"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Төлөгдөөгүй"
        PAID = "paid", "Төлөгдсөн"
        REFUNDED = "refunded", "Буцаагдсан"

    number = models.CharField("Захиалгын дугаар", max_length=20, unique=True, editable=False)
    token = models.UUIDField("Токен", default=uuid.uuid4, unique=True, editable=False)

    customer_name = models.CharField("Нэр", max_length=150)
    phone = models.CharField("Утас", max_length=20)
    email = models.EmailField("И-мэйл", blank=True)
    city = models.CharField("Хот/аймаг", max_length=100, default="Улаанбаатар")
    address = models.TextField("Хаяг")
    note = models.TextField("Нэмэлт тайлбар", blank=True)

    payment_method = models.CharField("Төлбөрийн хэлбэр", max_length=20, choices=PaymentMethod.choices)
    status = models.CharField("Төлөв", max_length=20, choices=Status.choices, default=Status.NEW)
    payment_status = models.CharField(
        "Төлбөрийн төлөв", max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.PENDING
    )
    paid_at = models.DateTimeField("Төлсөн огноо", null=True, blank=True)

    subtotal = models.DecimalField("Барааны дүн", max_digits=12, decimal_places=0, default=0)
    delivery_fee = models.DecimalField("Хүргэлт", max_digits=12, decimal_places=0, default=0)
    total = models.DecimalField("Нийт дүн", max_digits=12, decimal_places=0, default=0)

    qpay_invoice_id = models.CharField("QPay нэхэмжлэхийн дугаар", max_length=100, blank=True)
    qpay_qr_text = models.TextField("QPay QR текст", blank=True)
    qpay_qr_image = models.TextField("QPay QR зураг", blank=True)
    qpay_urls = models.JSONField("QPay банкны холбоосууд", default=list, blank=True)

    created_at = models.DateTimeField("Огноо", auto_now_add=True)
    updated_at = models.DateTimeField("Зассан огноо", auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Захиалга"
        verbose_name_plural = "Захиалга"

    def __str__(self):
        return self.number

    def save(self, *args, **kwargs):
        if not self.number:
            self.number = self._generate_number()
        super().save(*args, **kwargs)

    @staticmethod
    def _generate_number():
        prefix = "ET" + timezone.localdate().strftime("%y%m%d")
        last = Order.objects.filter(number__startswith=prefix).order_by("-number").first()
        seq = int(last.number[len(prefix):]) + 1 if last else 1
        return f"{prefix}{seq:04d}"

    def mark_paid(self):
        if self.payment_status != self.PaymentStatus.PAID:
            self.payment_status = self.PaymentStatus.PAID
            self.paid_at = timezone.now()
            if self.status == self.Status.NEW:
                self.status = self.Status.CONFIRMED
            self.save(update_fields=["payment_status", "paid_at", "status", "updated_at"])


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items", verbose_name="Захиалга")
    product = models.ForeignKey(
        "catalog.Product", on_delete=models.SET_NULL, null=True, related_name="order_items",
        verbose_name="Бараа (каталог)",
    )
    product_name = models.CharField("Бараа", max_length=255)
    sku = models.CharField("Код", max_length=64)
    unit_price = models.DecimalField("Нэгж үнэ", max_digits=12, decimal_places=0)
    quantity = models.PositiveIntegerField("Тоо")

    class Meta:
        verbose_name = "Захиалгын бараа"
        verbose_name_plural = "Захиалгын бараа"

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.product_name} x{self.quantity}"
