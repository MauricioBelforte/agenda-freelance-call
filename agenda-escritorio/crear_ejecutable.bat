@echo off
setlocal
cd /d "%~dp0"
python -m PyInstaller --noconfirm --clean --onefile --windowed --collect-all tzdata --name AgendaFreelance app.py
if errorlevel 1 (
  pause
  exit /b 1
)
