@echo off
echo ====================================
echo    ENERGIZER WW KIOSK SETUP
echo ====================================
echo.
echo This script will set up the Energizer WW Kiosk application on Windows 10.
echo.
echo IMPORTANT: This script must be run as Administrator!
echo.
pause

:: Check if running as administrator
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: This script must be run as Administrator!
    echo Right-click this file and select "Run as administrator"
    pause
    exit /b 1
)

echo Running as Administrator - proceeding with setup...
echo.

:: Check if Node.js is installed
echo Checking for Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js not found. Installing Node.js...
    echo.
    echo Attempting to install Node.js using winget...
    winget install OpenJS.NodeJS
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Failed to install Node.js automatically.
        echo Please download and install Node.js manually from: https://nodejs.org
        echo Then re-run this setup script.
        pause
        exit /b 1
    )
    echo.
    echo Node.js installation completed!
    echo Please restart this setup script to continue.
    pause
    exit /b 0
) else (
    echo Node.js found! Continuing with setup...
)

echo.
echo Installing application dependencies...

:: Install main application dependencies
echo Installing main dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install main dependencies
    echo Make sure you have an internet connection and try again.
    pause
    exit /b 1
)

:: Install server dependencies
echo Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install server dependencies
    echo Make sure you have an internet connection and try again.
    pause
    exit /b 1
)
cd ..

echo.
echo Creating desktop shortcuts...
call CREATE_SHORTCUTS.bat

echo.
echo ====================================
echo    SETUP COMPLETED SUCCESSFULLY!
echo ====================================
echo.
echo The Energizer WW Kiosk has been set up on this computer.
echo.
echo Desktop shortcuts created:
echo - Start Energizer WW Kiosk
echo - Stop Energizer WW Kiosk
echo.
echo You can now use these shortcuts to control the kiosk application.
echo.
echo IMPORTANT: The kiosk will run in fullscreen mode.
echo Press F11 or Escape to exit fullscreen during development.
echo.
pause