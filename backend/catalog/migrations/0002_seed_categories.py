from django.db import migrations

CATEGORIES = [
    ("Хово сэлбэг", "howo"),
    ("Норд сэлбэг", "nord"),
    ("Потон сэлбэг", "foton"),
    ("Чиргүүлийн сэлбэг", "chirguul"),
    ("Экскаватор сэлбэг", "excavator"),
    ("Грейдэр сэлбэг", "grader"),
    ("Ковш сэлбэг", "kovsh"),
    ("Индүү сэлбэг", "roller"),
    ("Бульдозер сэлбэг", "bulldozer"),
    ("Хөдөлгүүрийн сэлбэг", "engine"),
    ("Дугуй", "tires"),
    ("Аккумлятор", "battery"),
    ("Тос, тослох материал", "oil-lubricants"),
    ("Бүх төрлийн шүүр", "filters"),
    ("Гоёл чимэглэл", "accessories"),
]


def seed(apps, schema_editor):
    Category = apps.get_model("catalog", "Category")
    for i, (name, slug) in enumerate(CATEGORIES):
        Category.objects.get_or_create(slug=slug, defaults={"name": name, "sort_order": i})


def unseed(apps, schema_editor):
    apps.get_model("catalog", "Category").objects.filter(
        slug__in=[s for _, s in CATEGORIES], products__isnull=True
    ).delete()


class Migration(migrations.Migration):
    dependencies = [("catalog", "0001_initial")]
    operations = [migrations.RunPython(seed, unseed)]
