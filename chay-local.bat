@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Đang khởi động server thiệp Giáng Sinh 3D tại http://localhost:5173 ...
start "" "http://localhost:5173"
node server.js
pause
