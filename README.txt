====================================
ENERGIZER WW KIOSK - DEPLOYMENT GUIDE
====================================

WINDOWS 10 INSTALLATION INSTRUCTIONS

====================================
STEP 1: COPY FILES
====================================

1. Copy this entire "fresh" folder to your Windows 10 computer
   Recommended location: C:\energizerww\

   The folder should contain:
   - public/ (Electron and React files)
   - src/ (Source code)
   - server/ (Backend server)
   - SETUP_KIOSK.bat
   - START_ENERGIZER.bat
   - STOP_ENERGIZER.bat
   - CREATE_SHORTCUTS.bat
   - package.json
   - tsconfig.json

====================================
STEP 2: RUN SETUP (REQUIRED)
====================================

1. Right-click on "SETUP_KIOSK.bat"
2. Select "Run as administrator"
3. Wait for setup to complete (2-5 minutes)

The setup will:
- Install Node.js (if not present)
- Download all required dependencies
- Create desktop shortcuts

IMPORTANT: You MUST run as administrator or setup will fail!

====================================
STEP 3: USE THE APPLICATION
====================================

After setup, you'll have desktop shortcuts:

"Start Energizer WW Kiosk"
- Starts the kiosk application in fullscreen mode
- Automatically starts backend server
- Shows professional loading screen

"Stop Energizer WW Kiosk"  
- Stops all kiosk processes
- Safely shuts down server
- Closes application completely

====================================
TROUBLESHOOTING
====================================

Problem: "Node.js not found" error
Solution: Download Node.js from https://nodejs.org and install manually

Problem: Setup fails with permission error
Solution: Make sure you're running SETUP_KIOSK.bat as administrator

Problem: Shortcuts don't work
Solution: Re-run SETUP_KIOSK.bat as administrator

Problem: Kiosk won't start
Solution: Check Windows Defender/antivirus settings, may need to allow Node.js and Electron

Problem: Blank screen on startup
Solution: Wait 10-15 seconds for loading screen, check internet connection for first run

====================================
KIOSK OPERATION
====================================

- Application runs in fullscreen kiosk mode
- Professional loading screen shows during startup
- Settings button (gear icon) allows stopping kiosk
- For development: Press F11 or Escape to exit fullscreen
- Touch-friendly interface designed for customer interaction

====================================
SYSTEM REQUIREMENTS
====================================

- Windows 10 or later
- Internet connection (for initial setup only)
- 4GB RAM minimum
- 1GB free disk space
- Touchscreen recommended (but not required)

====================================
SUPPORT
====================================

If you encounter issues:
1. Check this README first
2. Try re-running SETUP_KIOSK.bat as administrator
3. Ensure Windows Defender isn't blocking the application
4. Verify internet connection during initial setup

For technical support, contact the deployment team with:
- Windows version
- Error messages (if any)
- Screenshot of the issue

====================================