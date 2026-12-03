#!/usr/bin/env bash
# Сброс пароля персонала на сервере, установленном через install.sh:  sudo bash /opt/vip-restobar/server/reset-password.sh [логин]
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "Запустите от root: sudo bash $0"; exit 1; }
LOGIN="${1:-staff@vip.com}"
APP_DIR=/opt/vip-restobar
DATA_DIR=/var/lib/vip-restobar
systemctl stop vip-restobar
trap 'systemctl start vip-restobar' EXIT
runuser -u vip -- env DATA_DIR="$DATA_DIR" node "$APP_DIR/server/server.js" --set-staff "$LOGIN"
