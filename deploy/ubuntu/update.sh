#!/usr/bin/env bash
# Pull the latest code and restart.   sudo bash /srv/etruck/deploy/ubuntu/update.sh
set -euo pipefail
APP_DIR=/srv/etruck
BRANCH="${1:-main}"
sudo -u etruck "$APP_DIR/deploy/ubuntu/backup.sh"
sudo -u etruck git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
sudo -u etruck "$APP_DIR/venv/bin/pip" install -r "$APP_DIR/backend/requirements.txt" -q
sudo -u etruck bash -c "cd $APP_DIR/backend && ../venv/bin/python manage.py migrate --noinput && ../venv/bin/python manage.py collectstatic --noinput -v0"
systemctl restart etruck
echo "Updated to $(git -C "$APP_DIR" log -1 --format='%h %s')"
