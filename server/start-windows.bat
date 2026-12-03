@echo off
rem ВИАЙПИ — запуск своего сервера на компьютере с Windows (например, в зале или на кухне).
chcp 65001 >nul
cd /d "%~dp0\.."
where node >nul 2>nul
if errorlevel 1 (
  echo Не найден Node.js. Установите версию LTS с https://nodejs.org и запустите файл снова.
  pause
  exit /b 1
)
if not exist "data\users.json" (
  echo Первый запуск: задайте пароль персонала для staff@vip.com
  node server\server.js --set-staff staff@vip.com
)
echo.
echo Сервер запускается. Не закрывайте это окно, пока работает приложение.
echo.
node server\server.js
pause
