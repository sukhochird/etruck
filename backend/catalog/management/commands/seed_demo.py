"""Create a few demo products so the storefront isn't empty during development."""
from django.core.management.base import BaseCommand

from catalog.models import Brand, Category, Product

DEMO = [
    ("howo", "Sinotruk", "Хово тоормосны колодк", "HW-BRK-001", "WG9100443050", "Хово A7, Хово 371", 85000, 95000, 40),
    ("howo", "Sinotruk", "Хово шүүрч авалтын диск 430мм", "HW-CLT-430", "WG9725160390", "Хово 336/371", 320000, None, 12),
    ("nord", "Nord", "Норд толгойн гэрэл (баруун)", "ND-HL-R01", "", "Nord 2015+", 210000, None, 6),
    ("foton", "Foton", "Потон усны помп", "FT-WP-110", "1110913900001", "Foton Auman", 145000, 160000, 9),
    ("excavator", "Komatsu", "Экскаваторын ковшны шүд", "EX-TTH-200", "205-70-19570", "Komatsu PC200", 38000, None, 120),
    ("engine", "Weichai", "Weichai WD615 поршений иж бүрдэл", "EN-PST-615", "61500030009", "Weichai WD615", 680000, None, 4),
    ("tires", "Triangle", "Дугуй 12.00R20 Triangle", "TR-1200R20", "", "Хово, Shacman", 890000, 950000, 30),
    ("battery", "Varta", "Аккумлятор 12V 200Ah", "BT-200AH", "", "Бүх төрлийн ачааны машин", 560000, None, 15),
    ("oil-lubricants", "Shell", "Shell Rimula R4 15W-40 20л", "OL-RIM-20", "", "Дизель хөдөлгүүр", 245000, None, 50),
    ("filters", "Fleetguard", "Түлшний шүүр FS1000", "FL-FS1000", "FS1000", "Cummins, Хово", 42000, None, 80),
    ("filters", "Weichai", "Тосны шүүр 61000070005", "FL-OIL-005", "61000070005", "Weichai WD615", 18000, None, 0),
    ("accessories", "", "Кабины LED гэрэл (хос)", "AC-LED-02", "", "Бүх төрөл", 65000, None, 25),
]


class Command(BaseCommand):
    help = "Seed demo products"

    def handle(self, *args, **opts):
        created = 0
        for cat, brand, name, sku, oem, models_, price, old, stock in DEMO:
            category = Category.objects.get(slug=cat)
            brand_obj = None
            if brand:
                brand_obj, _ = Brand.objects.get_or_create(slug=brand.lower(), defaults={"name": brand})
            _, was_created = Product.objects.get_or_create(
                sku=sku,
                defaults=dict(
                    category=category, brand=brand_obj, name=name, slug=sku.lower(),
                    oem_number=oem, compatible_models=models_, price=price, old_price=old,
                    stock=stock, is_featured=created < 8,
                    description=f"{name}. Тохирох: {models_}.",
                ),
            )
            created += was_created
        self.stdout.write(self.style.SUCCESS(f"{created} demo бараа үүслээ."))
