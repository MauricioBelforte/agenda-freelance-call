@echo off
chcp 65001 >nul
echo ============================================================
echo  INSTALADOR - FREELANCE TRACKER EN INICIO DE WINDOWS
echo ============================================================
echo.

:: Obtener ruta de la carpeta de inicio de Windows
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"

:: Crear acceso directo en la carpeta de inicio
set "VBS_PATH=%~dp0iniciar_servidor.vbs"

:: Crear un archivo VBS temporal para crear el acceso directo
set "TEMP_VBS=%TEMP%\crear_acceso.vbs"
echo Set WshShell = CreateObject("WScript.Shell") > "%TEMP_VBS%"
echo Set shortcut = WshShell.CreateShortcut("%STARTUP_DIR%\FreelanceTracker.lnk") >> "%TEMP_VBS%"
echo shortcut.TargetPath = "wscript.exe" >> "%TEMP_VBS%"
echo shortcut.Arguments = """%VBS_PATH%""" >> "%TEMP_VBS%"
echo shortcut.WorkingDirectory = "%~dp0" >> "%TEMP_VBS%"
echo shortcut.WindowStyle = 7 >> "%TEMP_VBS%"
echo shortcut.Description = "Freelance Tracker - Servidor de Respaldo" >> "%TEMP_VBS%"
echo shortcut.Save >> "%TEMP_VBS%"
wscript "%TEMP_VBS%"
del "%TEMP_VBS%"

:: Aplicar la instalación también en la sesión actual.
wscript "%VBS_PATH%"

echo.
echo  Instalacion completada!
echo.
echo  El servidor se iniciara automaticamente al encender Windows.
echo  El cliente solo necesita abrir Chrome y entrar a:
echo  http://localhost:8080/ (agregar a favoritos)
echo.
echo  Para iniciar ahora mismo, ejecuta iniciar_agenda.bat
echo.
pause
