@echo off
chcp 65001 >nul
echo ============================================================
echo  INICIANDO FREELANCE TRACKER
echo ============================================================
echo.

:: Verificar/iniciar el servidor correcto. Si hay un PowerShell antiguo
:: ocupando el puerto 8080, el gestor lo reemplaza de forma controlada.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0iniciar_servidor.ps1"
if errorlevel 1 (
  echo.
  echo No se pudo iniciar el servidor de respaldo.
  echo Revisa data\server.log para conocer el motivo.
  pause
  exit /b 1
)

:: Abrir Chrome en localhost:8080
start chrome "http://localhost:8080/"

echo.
echo  Servidor iniciado en background.
echo  Chrome abierto en http://localhost:8080/
echo.
echo  Puedes cerrar esta ventana. El servidor sigue corriendo.
echo.
pause
