# Deploy

## Backend → DigitalOcean droplet

1. Droplet үүсгэх (Ubuntu 24.04, 1–2 GB RAM хангалттай).
2. Домэйн: `api.<таны-домэйн>` гэсэн **A record**-ийг droplet-ийн IP руу заана
   (Vercel HTTPS тул backend бас HTTPS байх ёстой; Caddy сертификатыг автоматаар авна).
3. Droplet дээр:

```bash
curl -fsSL https://get.docker.com | sh
git clone git@github.com:<owner>/etruck.git && cd etruck/deploy
cp .env.example .env && nano .env        # API_DOMAIN, нууц үгс, CORS (Vercel URL)
docker compose up -d --build
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py seed_demo   # (сонголттой) туршилтын бараа
```

Admin: `https://api.<домэйн>/admin/`

Шинэчлэх: `git pull && docker compose up -d --build`

Нөөцлөх: `docker compose exec db pg_dump -U etruck etruck > backup.sql`

## Frontend → Vercel

1. Vercel дээр GitHub repo-г import хийнэ.
2. **Root Directory**: `frontend`
3. Environment variable: `NEXT_PUBLIC_API_URL=https://api.<домэйн>/api`
4. Deploy. Дараа нь Vercel-ийн URL-ыг (эсвэл өөрийн домэйн) backend-ийн `CORS_ALLOWED_ORIGINS`-д нэмээд
   `docker compose up -d` хийнэ.
