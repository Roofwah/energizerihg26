@echo off
echo ================================================
echo    STARTING ENERGIZER WW KIOSK (DEVELOPMENT)
echo ================================================
echo.

:: Get the directory where this batch file is located
set "APP_DIR=%~dp0"

echo Starting Energizer WW Kiosk from: %APP_DIR%
echo.

:: Start the backend server
echo Starting backend server...
cd /d "%APP_DIR%server"
start "Energizer Server" /min cmd /c "node server.js"

:: Wait for server to start
echo Waiting for server to initialize...
timeout /t 3 /nobreak >nul

:: Start the React development server
echo Starting React development server...
cd /d "%APP_DIR%"
start "React Dev Server" /min cmd /c "npm start"

:: Wait for React dev server to start
echo Waiting for React dev server to initialize...
timeout /t 15 /nobreak >nul

:: Start the Electron application
echo Starting kiosk application...
cd /d "%APP_DIR%"
set NODE_ENV=development
start "Energizer Kiosk" cmd /c "npx electron public/electron.js"

echo.
echo ================================================
echo    KIOSK STARTED SUCCESSFULLY! (DEV MODE)
echo ================================================
echo.
echo The kiosk application should now be running.
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo Use STOP_ENERGIZER.bat to stop the application.
echo.
echo This window will close in 10 seconds...
timeout /t 10 /nobreak >nul
exit