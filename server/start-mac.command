#!/bin/bash
# ВИАЙПИ — запуск на Mac двойным щелчком.
cd "$(dirname "$0")/.." || exit 1
bash server/start.sh
echo
read -n 1 -s -r -p "Сервер остановлен. Нажмите любую клавишу, чтобы закрыть окно…"
