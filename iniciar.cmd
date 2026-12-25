@echo off
rem Abre el juego en el navegador. Cierra esta ventana para apagar el servidor.
cd /d "%~dp0"
where npm >nul 2>nul || (echo Falta Node.js: instalalo desde https://nodejs.org y vuelve a abrir este archivo. & pause & exit /b 1)
if not exist node_modules call npm install || (pause & exit /b 1)
call npm run dev -- --open
pause
