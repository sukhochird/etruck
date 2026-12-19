"""Create demo products (same as the frontend demo data in frontend/src/lib/mock.ts)."""
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from catalog.models import Brand, Category, Product

DEMO = [
    ('howo', 'Sinotruk', 'Хово тоормосны колодк', 'HW-BRK-001', 'WG9100443050', 'Хово A7, Хово 371', 85000, 95000, 40),
    ('howo', 'Sinotruk', 'Хово шүүрч авалтын диск 430мм', 'HW-CLT-430', 'WG9725160390', 'Хово 336/371', 320000, None, 12),
    ('howo', 'Sinotruk', 'Хово кабины амортизатор', 'HW-CAB-210', 'WG1642430283', 'Хово A7', 98000, None, 18),
    ('nord', 'Nord', 'Норд толгойн гэрэл (баруун)', 'ND-HL-R01', '', 'Норд 2015+', 210000, None, 6),
    ('foton', 'Foton', 'Потон усны помп', 'FT-WP-110', '1110913900001', 'Потон Auman', 145000, 160000, 9),
    ('chirguul', 'BPW', 'Чиргүүлийн тэнхлэгийн подшипник', 'CH-BRG-330', '33118', 'BPW, Fuwa тэнхлэг', 76000, None, 24),
    ('excavator', 'Komatsu', 'Экскаваторын ковшны шүд', 'EX-TTH-200', '205-70-19570', 'Komatsu PC200', 38000, None, 120),
    ('excavator', 'Hyundai', 'Гидравлик насосны жийргэвчний иж бүрдэл', 'EX-SEAL-220', 'XJBN-00938', 'Hyundai R220LC-9', 185000, None, 7),
    ('grader', 'XCMG', 'Грейдэрийн хутга 7 нүхтэй', 'GR-BLD-07', '5D9553', 'XCMG GR165, CAT 140', 230000, None, 10),
    ('kovsh', '', 'Ковшны зүсэгч ир 2.2м', 'KV-EDG-22', '', 'Бүх төрлийн ковш', 410000, 450000, 5),
    ('roller', 'XCMG', 'Индүүний вибраторын подшипник', 'RL-VBR-140', 'NJ2326', 'XCMG XS143', 265000, None, 8),
    ('bulldozer', 'Shantui', 'Бульдозерын гинжний холбоос', 'BD-TRK-16', '16Y-40-09000', 'Shantui SD16', 540000, None, 4),
    ('engine', 'Weichai', 'Weichai WD615 поршений иж бүрдэл', 'EN-PST-615', '61500030009', 'Weichai WD615', 680000, None, 4),
    ('engine', 'Cummins', 'Cummins турбо компрессор', 'EN-TRB-6CT', '3539697', 'Cummins 6CT8.3', 1450000, 1600000, 3),
    ('tires', 'Triangle', 'Дугуй 12.00R20 Triangle', 'TR-1200R20', '', 'Хово, Shacman', 890000, 950000, 30),
    ('tires', 'Advance', 'Дугуй 315/80R22.5 Advance', 'TR-31580', '', 'Хово, Потон', 760000, None, 22),
    ('battery', '', 'Аккумлятор 12V 200Ah', 'BT-200AH', '', 'Бүх төрлийн ачааны машин', 560000, None, 15),
    ('oil-lubricants', '', 'Дизель хөдөлгүүрийн тос 15W-40', 'OL-RIM-20', '', 'Дизель хөдөлгүүр', 245000, None, 50),
    ('oil-lubricants', 'Mobil', 'Mobilgrease XHP 222 тосолгооны өөх 18кг', 'OL-XHP-18', '', 'Холхивч, хөдлөх эд анги', 320000, None, 14),
    ('filters', 'Fleetguard', 'Түлшний шүүр FS1000', 'FL-FS1000', 'FS1000', 'Cummins, Хово', 42000, None, 80),
    ('filters', 'Weichai', 'Тосны шүүр 61000070005', 'FL-OIL-005', '61000070005', 'Weichai WD615', 18000, None, 0),
    ('filters', 'Donaldson', 'Агаарын шүүр K2841', 'FL-AIR-2841', 'P532966', 'Хово, Shacman', 68000, None, 35),
    ('accessories', '', 'Кабины LED гэрэл (хос)', 'AC-LED-02', '', 'Бүх төрөл', 65000, None, 25),
    ('accessories', '', 'Хромон радиаторын сараалж', 'AC-CHR-01', '', 'Хово A7, Shacman X3000', 180000, None, 11),
]


class Command(BaseCommand):
    help = "Seed demo products"

    def handle(self, *args, **opts):
        created = 0
        for i, (cat, brand, name, sku, oem, models_, price, old, stock) in enumerate(DEMO):
            category = Category.objects.get(slug=cat)
            brand_obj = None
            if brand:
                brand_obj, _ = Brand.objects.get_or_create(slug=slugify(brand), defaults={"name": brand})
            _, was_created = Product.objects.get_or_create(
                sku=sku,
                defaults=dict(
                    category=category, brand=brand_obj, name=name, slug=sku.lower(),
                    oem_number=oem, compatible_models=models_, price=price, old_price=old,
                    stock=stock, is_featured=i % 3 == 0,
                    description=f"{name}. Тохирох: {models_}.",
                ),
            )
            created += was_created
        self.stdout.write(self.style.SUCCESS(f"{created} demo бараа үүслээ."))
