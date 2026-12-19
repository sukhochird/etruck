# Deploy

## Backend → Ubuntu сервер (Django + gunicorn + nginx + SQLite)

Шаардлага: **Ubuntu 24.04** (Python 3.12+; Django 6.1 22.04 дээр ажиллахгүй), 1 GB+ RAM.

### 1. Домэйн

`api.<таны-домэйн>` гэсэн **A record**-ийг серверийн IP руу заана. Vercel HTTPS дээр ажилладаг тул
API бас HTTPS байх ёстой; сертификатыг `install.sh` Let's Encrypt-ээс автоматаар авна.

### 2. Код татах (private repo тул deploy key)

```bash
sudo ssh-keygen -t ed25519 -N "" -f /root/.ssh/etruck_deploy
sudo cat /root/.ssh/etruck_deploy.pub
```

Гарсан мөрийг GitHub → `sukhochird/etruck` → Settings → Deploy keys → **Add deploy key** хэсэгт хуулна (write эрх хэрэггүй). Дараа нь:

```bash
sudo GIT_SSH_COMMAND="ssh -i /root/.ssh/etruck_deploy -o StrictHostKeyChecking=accept-new" \
  git clone git@github.com:sukhochird/etruck.git /srv/etruck
sudo git -C /srv/etruck config core.sshCommand "ssh -i /home/etruck/.ssh/etruck_deploy -o StrictHostKeyChecking=accept-new"
```

### 3. Суулгах

```bash
sudo bash /srv/etruck/deploy/ubuntu/install.sh api.<домэйн> <имэйл> https://etruck.vercel.app
sudo mkdir -p /home/etruck/.ssh && sudo cp /root/.ssh/etruck_deploy* /home/etruck/.ssh/ \
  && sudo chown -R etruck:etruck /home/etruck/.ssh && sudo chmod 600 /home/etruck/.ssh/etruck_deploy
sudo -u etruck bash -c 'cd /srv/etruck/backend && ../venv/bin/python manage.py createsuperuser'
sudo -u etruck bash -c 'cd /srv/etruck/backend && ../venv/bin/python manage.py seed_demo'   # (сонголттой) 24 туршилтын бараа
```

`install.sh` хийдэг зүйлс: python venv, `etruck` хэрэглэгч, `/srv/etruck/backend/.env` (нууц түлхүүр автоматаар),
migrate + collectstatic, gunicorn systemd service, nginx, UFW firewall, өдөр бүрийн нөөцлөлт, HTTPS сертификат.

Админ самбар: `https://<frontend-домэйн>/admin` (createsuperuser-ээр үүсгэсэн нэр, нууц үгээр нэвтэрнэ).
Ангилал, бараа (зураг upload), захиалгыг эндээс удирдана. Хуучин Django admin `https://api.<домэйн>/admin/` бас ажиллана.
Админ самбар нь API-г хөтчөөс шууд дууддаг тул frontend домэйн `.env`-ийн `CORS_ALLOWED_ORIGINS`-д заавал байх ёстой.

### Байршил

| Юу | Хаана |
|---|---|
| Код | `/srv/etruck` |
| Тохиргоо (банк, QPay, CORS) | `/srv/etruck/backend/.env` → өөрчилсний дараа `sudo systemctl restart etruck` |
| SQLite өгөгдлийн сан | `/var/lib/etruck/db.sqlite3` |
| Барааны зураг | `/var/lib/etruck/media/` |
| Нөөц (өдөр бүр 03:30, 14 хоног хадгална) | `/var/backups/etruck/` |
| Лог | `sudo journalctl -u etruck -f` |

### Шинэчлэх

```bash
sudo bash /srv/etruck/deploy/ubuntu/update.sh
```

(Эхлээд нөөц авна, `git pull`, шаардлагатай сан, migrate, restart.)

### Нөөцөөс сэргээх

```bash
sudo systemctl stop etruck
gunzip -c /var/backups/etruck/db-<огноо>.sqlite3.gz | sudo -u etruck tee /var/lib/etruck/db.sqlite3 >/dev/null
sudo rm -f /var/lib/etruck/db.sqlite3-wal /var/lib/etruck/db.sqlite3-shm
sudo systemctl start etruck
```

## Frontend → Vercel

Vercel project-ийн Environment Variables-д `NEXT_PUBLIC_API_URL=https://api.<домэйн>/api` нэмээд redeploy хийнэ.
Өөр домэйн (жишээ нь `https://etruck.mn`) frontend-д холбовол backend-ийн `.env` дахь `CORS_ALLOWED_ORIGINS`-д
таслалаар нэмээд `sudo systemctl restart etruck`.
