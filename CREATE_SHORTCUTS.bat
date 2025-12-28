@echo off
echo ================================================
echo    CREATING DESKTOP SHORTCUTS
echo ================================================
echo.
echo Creating desktop shortcuts for Energizer WW Kiosk...

set "DESKTOP=%USERPROFILE%\Desktop"
set "APP_DIR=%~dp0"

echo Desktop location: %DESKTOP%
echo Application location: %APP_DIR%
echo.

echo Creating "Start Energizer WW Kiosk" shortcut...
powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%DESKTOP%\Start Energizer WW Kiosk.lnk'); $Shortcut.TargetPath = '%APP_DIR%START_ENERGIZER.bat'; $Shortcut.WorkingDirectory = '%APP_DIR%'; $Shortcut.Description = 'Start the Energizer WW Kiosk Application'; $Shortcut.Save()"

if %errorlevel% equ 0 (
    echo - Start shortcut created successfully
) else (
    echo - ERROR creating start shortcut
)

echo Creating "Stop Energizer WW Kiosk" shortcut...
powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%DESKTOP%\Stop Energizer WW Kiosk.lnk'); $Shortcut.TargetPath = '%APP_DIR%STOP_ENERGIZER.bat'; $Shortcut.WorkingDirectory = '%APP_DIR%'; $Shortcut.Description = 'Stop the Energizer WW Kiosk Application'; $Shortcut.Save()"

if %errorlevel% equ 0 (
    echo - Stop shortcut created successfully
) else (
    echo - ERROR creating stop shortcut
)

echo.
echo ================================================
echo    DESKTOP SHORTCUTS CREATED!
echo ================================================
echo.
echo The following shortcuts have been created on your desktop:
echo - Start Energizer WW Kiosk
echo - Stop Energizer WW Kiosk
echo.
echo You can now use these shortcuts to control the kiosk application.
echo.
pause