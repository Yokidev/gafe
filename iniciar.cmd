@echo off
rem Abre el juego en el navegador. Cierra esta ventana para apagar el servidor.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0herramientas\servir.ps1" -Abrir
pause
