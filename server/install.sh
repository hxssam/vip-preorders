#!/usr/bin/env bash
# ------------------------------------------------------------------
#  ВИАЙПИ · установка на свой сервер (Ubuntu 22.04/24.04, Debian 12, Raspberry Pi OS).
#  Запуск (от root):   sudo bash server/install.sh            — по IP-адресу, порт 80
#                      sudo bash server/install.sh my.ru       — по домену, с HTTPS (Caddy)
#  Повторный запуск = обновление: файлы сайта обновятся, данные и пароли сохранятся.
# ------------------------------------------------------------------
set -euo pipefail

DOMAIN="${1:-}"
APP_DIR=/opt/vip-restobar
DATA_DIR=/var/lib/vip-restobar
SVC=vip-restobar
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

say() { printf '\n\033[1;33m▶ %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Запустите от имени root: sudo bash server/install.sh"
[ -f "$SRC/server/server.js" ] || die "Не найден server/server.js рядом со скриптом."
command -v systemctl >/dev/null 2>&1 || die "Нужна система с systemd (Ubuntu / Debian)."

say "1/5  Node.js"
need_node=1
if command -v node >/dev/null 2>&1; then
  major="$(node -p 'process.versions.node.split(".")[0]')"
  [ "$major" -ge 18 ] && need_node=0
fi
if [ "$need_node" -eq 1 ]; then
  if command -v apt-get >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -y
    apt-get install -y nodejs
  else
    die "Установите Node.js 18 или новее и запустите скрипт снова."
  fi
  major="$(node -p 'process.versions.node.split(".")[0]')"
  [ "$major" -ge 18 ] || die "Из репозитория установился Node.js $major — нужен 18+. Установите свежий Node.js (https://nodejs.org) и повторите."
fi
echo "Node.js $(node -v)"

say "2/5  Файлы приложения → $APP_DIR"
id vip >/dev/null 2>&1 || useradd --system --home "$DATA_DIR" --shell /usr/sbin/nologin vip
mkdir -p "$APP_DIR" "$DATA_DIR"
for item in index.html net-check.html sw.js manifest.webmanifest version.json css js assets server README.md; do
  [ -e "$SRC/$item" ] || continue
  rm -rf "$APP_DIR/$item"
  cp -a "$SRC/$item" "$APP_DIR/$item"
done
chown -R root:root "$APP_DIR"
chown -R vip:vip "$DATA_DIR"
chmod 700 "$DATA_DIR"

say "3/5  Пароль персонала"
if [ ! -s "$DATA_DIR/users.json" ] || ! grep -q '"role":"staff"' "$DATA_DIR/users.json"; then
  echo "Логин персонала: staff@vip.com — задайте для него пароль (не короче 6 символов)."
  while :; do
    read -r -s -p "Пароль: " P1; echo
    read -r -s -p "Ещё раз: " P2; echo
    [ "$P1" = "$P2" ] && [ "${#P1}" -ge 6 ] && break
    echo "Пароли не совпали или короче 6 символов. Ещё раз."
  done
  runuser -u vip -- env VIP_STAFF_PASSWORD="$P1" DATA_DIR="$DATA_DIR" node "$APP_DIR/server/server.js" --set-staff staff@vip.com
  unset P1 P2
else
  echo "Пароль уже задан — оставляю как есть (сменить: node server.js --set-staff, см. README)."
fi

say "4/5  Служба systemd"
if [ -n "$DOMAIN" ]; then HOSTV=127.0.0.1; PORTV=3000; else HOSTV=0.0.0.0; PORTV=80; fi
cat > /etc/systemd/system/$SVC.service <<UNIT
[Unit]
Description=ВИАЙПИ — заказы (свой сервер)
After=network.target

[Service]
Type=simple
User=vip
Group=vip
WorkingDirectory=$APP_DIR
Environment=DATA_DIR=$DATA_DIR
Environment=HOST=$HOSTV
Environment=PORT=$PORTV
ExecStart=$(command -v node) $APP_DIR/server/server.js
Restart=always
RestartSec=3
AmbientCapabilities=CAP_NET_BIND_SERVICE
CapabilityBoundingSet=CAP_NET_BIND_SERVICE
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable $SVC >/dev/null 2>&1
systemctl restart $SVC
sleep 1
systemctl is-active --quiet $SVC || { journalctl -u $SVC -n 20 --no-pager; die "Служба не запустилась (см. журнал выше)."; }

say "5/5  Адрес"
if [ -n "$DOMAIN" ]; then
  if ! command -v caddy >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get install -y caddy || die "Не удалось поставить Caddy. Можно поставить nginx/другой прокси на 127.0.0.1:3000 самостоятельно."
  fi
  cat > /etc/caddy/Caddyfile <<CADDY
$DOMAIN {
	reverse_proxy 127.0.0.1:3000 {
		flush_interval -1
	}
}
CADDY
  systemctl enable caddy >/dev/null 2>&1 || true
  systemctl restart caddy
  echo
  echo "Готово. Откройте:  https://$DOMAIN"
  echo "(домен должен указывать на IP этого сервера, порты 80 и 443 открыты — сертификат HTTPS выпустится сам)"
else
  IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
  echo
  echo "Готово. Откройте:  http://${IP:-IP-сервера}"
  echo "Без домена нет HTTPS: приложение работает, но без офлайн-режима «установки» и без кнопки «Поделиться» (картинку можно скачать)."
fi
echo
echo "Данные: $DATA_DIR  (db.json, users.json, backups/ — копии каждый день)"
echo "Журнал: journalctl -u $SVC -f"
