#!/usr/bin/env bash
# Etruck backend: first-time install on Ubuntu 24.04 (Django + gunicorn + nginx + SQLite).
# Run as root from the repo:   sudo bash deploy/ubuntu/install.sh api.example.mn you@example.com
set -euo pipefail

DOMAIN="${1:?Usage: install.sh <api-domain> <email-for-ssl> [frontend-origin]}"
EMAIL="${2:?Usage: install.sh <api-domain> <email-for-ssl> [frontend-origin]}"
FRONTEND_ORIGIN="${3:-https://etruck.vercel.app}"

APP_USER=etruck
SRC_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
APP_DIR=/srv/etruck
DATA_DIR=/var/lib/etruck
BACKUP_DIR=/var/backups/etruck
ENV_FILE="$APP_DIR/backend/.env"

[ "$(id -u)" = 0 ] || { echo "Run with sudo."; exit 1; }

echo "==> Packages"
apt-get update -y
apt-get install -y python3 python3-venv python3-dev build-essential sqlite3 nginx git \
  certbot python3-certbot-nginx ufw

echo "==> User and folders"
id "$APP_USER" >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/$APP_USER --shell /bin/bash "$APP_USER"
mkdir -p "$DATA_DIR/media" "$DATA_DIR/static" "$BACKUP_DIR"
if [ "$SRC_DIR" != "$APP_DIR" ]; then
  if [ -d "$APP_DIR/.git" ]; then
    echo "$APP_DIR already exists; using it (run update.sh to pull new code)."
  else
    cp -a "$SRC_DIR" "$APP_DIR"
  fi
fi
chown -R "$APP_USER:$APP_USER" "$APP_DIR" "$DATA_DIR" "$BACKUP_DIR"
git config --system --add safe.directory "$APP_DIR" || true

echo "==> Python venv"
sudo -u "$APP_USER" python3 -m venv "$APP_DIR/venv"
sudo -u "$APP_USER" "$APP_DIR/venv/bin/pip" install --upgrade pip -q
sudo -u "$APP_USER" "$APP_DIR/venv/bin/pip" install -r "$APP_DIR/backend/requirements.txt" -q

echo "==> Settings ($ENV_FILE)"
if [ ! -f "$ENV_FILE" ]; then
  SECRET=$(python3 -c 'import secrets; print(secrets.token_urlsafe(50))')
  cat > "$ENV_FILE" <<ENV
DJANGO_SECRET_KEY=$SECRET
DJANGO_DEBUG=false
DJANGO_ALLOWED_HOSTS=$DOMAIN
CSRF_TRUSTED_ORIGINS=https://$DOMAIN
CORS_ALLOWED_ORIGINS=$FRONTEND_ORIGIN
BACKEND_PUBLIC_URL=https://$DOMAIN
SQLITE_PATH=$DATA_DIR/db.sqlite3
MEDIA_ROOT=$DATA_DIR/media
STATIC_ROOT=$DATA_DIR/static
QPAY_BASE_URL=https://merchant.qpay.mn
QPAY_USERNAME=
QPAY_PASSWORD=
QPAY_INVOICE_CODE=
BANK_NAME=Хаан банк
BANK_ACCOUNT_NUMBER=0000000000
BANK_ACCOUNT_NAME=Etruck ХХК
ENV
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
else
  echo "Keeping existing $ENV_FILE"
fi

echo "==> Database and static files"
sudo -u "$APP_USER" bash -c "cd $APP_DIR/backend && ../venv/bin/python manage.py migrate --noinput && ../venv/bin/python manage.py collectstatic --noinput -v0"

echo "==> systemd (gunicorn)"
install -m 644 "$APP_DIR/deploy/ubuntu/etruck.service" /etc/systemd/system/etruck.service
systemctl daemon-reload
systemctl enable --now etruck
systemctl restart etruck

echo "==> nginx"
sed "s/__DOMAIN__/$DOMAIN/g" "$APP_DIR/deploy/ubuntu/nginx.conf" > /etc/nginx/sites-available/etruck
ln -sf /etc/nginx/sites-available/etruck /etc/nginx/sites-enabled/etruck
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "==> Firewall"
ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null

echo "==> Daily SQLite backup (03:30)"
cat > /etc/cron.d/etruck-backup <<CRON
30 3 * * * $APP_USER $APP_DIR/deploy/ubuntu/backup.sh >> /var/log/etruck-backup.log 2>&1
CRON
touch /var/log/etruck-backup.log && chown "$APP_USER" /var/log/etruck-backup.log

echo "==> HTTPS certificate"
if certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect; then
  echo "HTTPS ready: https://$DOMAIN/admin/"
else
  echo "!! Certificate failed. Check that the A record of $DOMAIN points to this server, then run:"
  echo "   sudo certbot --nginx -d $DOMAIN -m $EMAIL --agree-tos --redirect"
fi

cat <<DONE

Done. Next steps:
  1) Admin user:   sudo -u $APP_USER bash -c 'cd $APP_DIR/backend && ../venv/bin/python manage.py createsuperuser'
  2) (optional)    sudo -u $APP_USER bash -c 'cd $APP_DIR/backend && ../venv/bin/python manage.py seed_demo'
  3) Edit bank / QPay settings in $ENV_FILE, then: sudo systemctl restart etruck
  4) Vercel: NEXT_PUBLIC_API_URL=https://$DOMAIN/api
DONE
