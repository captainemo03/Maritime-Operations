@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Once nodejs.org adresinden Node.js kurun. & pause & exit /b)
node sunucu.js
pause
