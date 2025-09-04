@REM Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

@echo off
taskkill /f /im chrome.exe > nul 2>&1
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir="C:\ChromeDevSession" --disable-web-security

@REM Fernando Salazar Manzano - Desarrollador Web - SISTEMAS