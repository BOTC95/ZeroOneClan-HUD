@echo off
cd /d "%~dp0"
where npm >nul 2>&1
if errorlevel 1 (echo Installiere zuerst Node.js LTS. & pause & exit /b 1)
call npm ci
if errorlevel 1 (pause & exit /b 1)
call npm run pack
if errorlevel 1 (pause & exit /b 1)
echo Build abgeschlossen. Suche die erzeugte ZIP-Datei im Projektordner.
pause
