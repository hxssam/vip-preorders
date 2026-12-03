#!/usr/bin/env bash
# Запуск без установки службы (Mac / Linux / мини-ПК):  bash server/start.sh
cd "$(dirname "$0")/.." || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Не найден Node.js. Установите версию LTS с https://nodejs.org (для Mac — файл .pkg) и запустите снова."
  exit 1
fi
if [ ! -s data/users.json ]; then
  echo "Первый запуск: задайте пароль персонала для staff@vip.com (не короче 6 символов)."
  node server/server.js --set-staff staff@vip.com || exit 1
fi
echo
echo "Не закрывайте это окно, пока работает приложение."
echo
# на Mac: не даём компьютеру засыпать, пока сервер работает
if command -v caffeinate >/dev/null 2>&1; then exec caffeinate -i node server/server.js; fi
exec node server/server.js
