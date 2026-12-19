from django.db import migrations

# Final category list and order (from the owner, 2026-12-19).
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


def apply_order(apps, schema_editor):
    """Make sure every category exists with the right name and position."""
    Category = apps.get_model("catalog", "Category")
    for i, (name, slug) in enumerate(CATEGORIES):
        Category.objects.update_or_create(slug=slug, defaults={"name": name, "sort_order": i, "is_active": True})


class Migration(migrations.Migration):
    dependencies = [("catalog", "0003_mongolian_field_labels")]
    operations = [migrations.RunPython(apply_order, migrations.RunPython.noop)]
