# Etruck — ачааны машин, хүнд техникийн сэлбэгийн онлайн дэлгүүр

Monorepo:

- `backend/` — Django 6.1 + Django REST Framework + SQLite (API, Django admin, QPay, захиалга)
- `deploy/ubuntu/` — Ubuntu сервер дээр суулгах скрипт (gunicorn + nginx + HTTPS), `deploy/README.md`-г харна уу
- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS)

## Ажиллуулах

### Backend

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate          # 15 ангилал автоматаар үүснэ
python manage.py seed_demo        # (сонголттой) туршилтын 24 бараа
python manage.py createsuperuser  # admin хэрэглэгч
python manage.py runserver 8000
```

Админ самбар: http://localhost:3000/admin (shadcn/ui) — ангилал, бараа (зураг upload), захиалга удирдах.
Django admin: http://localhost:8000/admin/ (нөөц хувилбар).
Тохиргоог орчны хувьсагчаар өгнө: `backend/.env.example`-г харна уу.

### Frontend

```bash
cd frontend
cp .env.example .env.local        # NEXT_PUBLIC_API_URL=http://localhost:8000/api
npm install
npm run dev                       # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` тохируулаагүй бол frontend нь backend-гүйгээр жишээ (demo) өгөгдөл дээр ажиллана.

## Боломжууд

- Ангилал, бараа (код, OEM дугаар, тохирох загвар, брэнд, үлдэгдэл, хямдрал, олон зураг)
- Хайлт: нэр, код, OEM дугаар, машины загвар, брэндээр; эрэмбэлэх, хуудаслах
- Сагс (browser localStorage), checkout, захиалгын хуудас
- Төлбөр: **QPay** (QR + банкны апп-ын холбоос, төлөгдсөн эсэхийг автоматаар шалгана) болон **дансаар шилжүүлэх**
  (admin дээр "Төлбөр төлөгдсөн гэж тэмдэглэх" үйлдлээр баталгаажуулна)
- Захиалга үүсэхэд үлдэгдэл хасагдана, үнийг сервер дээр тооцно

## API

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/api/categories/` | Ангиллууд |
| GET | `/api/products/?category=&search=&ordering=&min_price=&max_price=&in_stock=&featured=` | Бараа |
| GET | `/api/products/<slug>/` | Барааны дэлгэрэнгүй |
| GET | `/api/payment-info/` | Төлбөрийн хэлбэр, дансны мэдээлэл |
| POST | `/api/orders/` | Захиалга үүсгэх |
| GET | `/api/orders/<token>/` | Захиалга харах |
| POST | `/api/orders/<token>/check-payment/` | QPay төлбөр шалгах |
| GET/POST | `/api/payments/qpay/callback/?order=<token>` | QPay callback |

## QPay

`QPAY_USERNAME`, `QPAY_PASSWORD`, `QPAY_INVOICE_CODE`-г QPay-ээс авсан merchant эрхээр бөглөнө.
Production дээр `QPAY_BASE_URL=https://merchant.qpay.mn`, `BACKEND_PUBLIC_URL`-д backend-ийн нийтийн хаягийг өгнө.
QPay тохируулаагүй, `DJANGO_DEBUG=false` үед checkout зөвхөн дансаар шилжүүлэх сонголттой харагдана.

## Deploy

Frontend → Vercel, backend → Ubuntu сервер (gunicorn + nginx + SQLite, HTTPS автоматаар). Дэлгэрэнгүй: [deploy/README.md](deploy/README.md)

## Тест

```bash
cd backend && python manage.py test tests
```
