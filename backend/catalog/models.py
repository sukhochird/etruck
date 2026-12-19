from django.db import models


class Category(models.Model):
    name = models.CharField("Нэр", max_length=120)
    slug = models.SlugField("URL нэр (латин)", unique=True)
    description = models.TextField("Тайлбар", blank=True)
    image = models.ImageField("Зураг", upload_to="categories/", blank=True)
    sort_order = models.PositiveIntegerField("Эрэмбэ", default=0)
    is_active = models.BooleanField("Идэвхтэй", default=True)

    class Meta:
        ordering = ["sort_order", "name"]
        verbose_name = "Ангилал"
        verbose_name_plural = "Ангилал"

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField("Нэр", max_length=120, unique=True)
    slug = models.SlugField("URL нэр (латин)", unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Брэнд / үйлдвэрлэгч"
        verbose_name_plural = "Брэнд / үйлдвэрлэгч"

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products", verbose_name="Ангилал"
    )
    brand = models.ForeignKey(
        Brand, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="products", verbose_name="Брэнд",
    )
    name = models.CharField("Нэр", max_length=255)
    slug = models.SlugField("URL нэр (латин)", max_length=255, unique=True)
    sku = models.CharField("Барааны код", max_length=64, unique=True)
    oem_number = models.CharField("OEM / каталогийн дугаар", max_length=128, blank=True, db_index=True)
    compatible_models = models.CharField(
        "Тохирох машин/загвар", max_length=500, blank=True,
        help_text="Жишээ: Хово A7, Sinotruk 371",
    )
    description = models.TextField("Тайлбар", blank=True)
    price = models.DecimalField("Үнэ (₮)", max_digits=12, decimal_places=0)
    old_price = models.DecimalField(
        "Хуучин үнэ (₮)", max_digits=12, decimal_places=0, null=True, blank=True,
        help_text="Хямдралтай үед хуучин үнийг бичнэ",
    )
    stock = models.PositiveIntegerField("Үлдэгдэл", default=0)
    image = models.ImageField("Үндсэн зураг", upload_to="products/", blank=True)
    is_active = models.BooleanField("Идэвхтэй", default=True)
    is_featured = models.BooleanField("Онцлох", default=False)
    created_at = models.DateTimeField("Нэмсэн огноо", auto_now_add=True)
    updated_at = models.DateTimeField("Зассан огноо", auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Бараа"
        verbose_name_plural = "Бараа"

    def __str__(self):
        return f"{self.name} ({self.sku})"

    @property
    def in_stock(self):
        return self.stock > 0


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images", verbose_name="Бараа")
    image = models.ImageField("Зураг", upload_to="products/")
    sort_order = models.PositiveIntegerField("Эрэмбэ", default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "Нэмэлт зураг"
        verbose_name_plural = "Нэмэлт зургууд"
