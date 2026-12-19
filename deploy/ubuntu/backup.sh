#!/usr/bin/env bash
# Safe online copy of the SQLite database + media; keeps 14 days.
set -euo pipefail
DATA_DIR=/var/lib/etruck
BACKUP_DIR=/var/backups/etruck
STAMP=$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"
if [ -f "$DATA_DIR/db.sqlite3" ]; then
  sqlite3 "$DATA_DIR/db.sqlite3" ".backup '$BACKUP_DIR/db-$STAMP.sqlite3'"
  gzip "$BACKUP_DIR/db-$STAMP.sqlite3"
fi
tar -czf "$BACKUP_DIR/media-$STAMP.tar.gz" -C "$DATA_DIR" media
find "$BACKUP_DIR" -type f -mtime +14 -delete
echo "$STAMP backup ok"
