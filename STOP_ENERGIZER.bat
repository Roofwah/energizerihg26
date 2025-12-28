@echo off
echo ================================================
echo    STOPPING ENERGIZER WW KIOSK
echo ================================================
echo.

echo Stopping all Energizer WW Kiosk processes...

:: Stop Electron applications
echo Stopping Electron application...
taskkill /F /IM electron.exe >nul 2>&1
if %errorlevel% equ 0 (
    echo - Electron application stopped
) else (
    echo - No Electron application running
)

:: Stop Node.js server processes
echo Stopping backend server...
taskkill /F /IM node.exe >nul 2>&1
if %errorlevel% equ 0 (
    echo - Backend server stopped
) else (
    echo - No backend server running
)

:: Stop any remaining React processes
for /f "tokens=5" %%a in ('netstat -aon ^| find "3000" ^| find "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo - React development server stopped
)

:: Stop any remaining backend processes
for /f "tokens=5" %%a in ('netstat -aon ^| find "5001" ^| find "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo - Backend server on port 5001 stopped
)

echo.
echo ================================================
echo    KIOSK STOPPED SUCCESSFULLY!
echo ================================================
echo.
echo All Energizer WW Kiosk processes have been stopped.
echo.
timeout /t 3 /nobreak >nul