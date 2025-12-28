const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { exec } = require('child_process');
const fs = require('fs');
const os = require('os');

let mainWindow;

// Fix cache permission issues by setting a custom cache directory
const userDataPath = path.join(os.homedir(), 'AppData', 'Local', 'EnergizerWW');
const cachePath = path.join(userDataPath, 'cache');

// Ensure directories exist
try {
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }
  if (!fs.existsSync(cachePath)) {
    fs.mkdirSync(cachePath, { recursive: true });
  }
} catch (error) {
  console.log('Cache directory creation warning:', error.message);
}

// Set custom paths before app is ready
app.setPath('userData', userDataPath);
app.setPath('cache', cachePath);

// Additional command line switches to prevent cache issues
app.commandLine.appendSwitch('--disable-web-security');
app.commandLine.appendSwitch('--disable-gpu-sandbox');
app.commandLine.appendSwitch('--no-sandbox');
app.commandLine.appendSwitch('--disable-background-timer-throttling');
app.commandLine.appendSwitch('--disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('--disable-renderer-backgrounding');

function createWindow() {
  // Create the browser window.
  // Fullscreen configuration for kiosk application
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    fullscreen: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      devTools: false
    },
    icon: path.join(__dirname, 'logo512.png'),
    title: 'Sales Dashboard',
    autoHideMenuBar: true
  });

  // Load the app - always load the built HTML file for deployment
  const loadApp = async () => {
    // First, show the loading screen
    console.log('Showing loading screen...');
    await mainWindow.loadFile(path.join(__dirname, 'loading.html'));
    
    // Show loading screen for 3 seconds
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Always load the built index.html file for deployment
    console.log('Loading built React application...');
    try {
      const startUrl = `file://${path.join(__dirname, '..', 'build', 'index.html')}`;
      await mainWindow.loadURL(startUrl);
      console.log('Application loaded successfully');
    } catch (error) {
      console.error('Failed to load application:', error.message);
      // Show error page
      const errorHtml = `
        <html>
          <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white;">
            <h1>Application Load Error</h1>
            <p>Failed to load the Energizer WW Kiosk application</p>
            <p>Error: ${error.message}</p>
            <button onclick="location.reload()" style="padding: 10px 20px; font-size: 16px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Retry</button>
          </body>
        </html>
      `;
      mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(errorHtml)}`);
    }
  };

  loadApp();

  // Development keyboard shortcuts
  if (isDev) {
    mainWindow.webContents.on('before-input-event', (event, input) => {
      // F11 to toggle fullscreen
      if (input.key === 'F11' && input.type === 'keyDown') {
        const isFullScreen = mainWindow.isFullScreen();
        mainWindow.setFullScreen(!isFullScreen);
      }
      // Escape to exit fullscreen
      if (input.key === 'Escape' && input.type === 'keyDown' && mainWindow.isFullScreen()) {
        mainWindow.setFullScreen(false);
      }
    });
  }

  // Open DevTools in development
  if (isDev) {
    // mainWindow.webContents.openDevTools(); // Disabled for production
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Handle printing to default printer
ipcMain.handle('print-coupon', async (event, data) => {
  try {
      const {
        name,
        store,
        storeNumber,
        state,
        role,
        sold,
        displayed,
        unpacked,
        maxAASales,
        maxAAUnits,
        maxAAASales,
        maxAAAUnits,
        totalSales,
        totalUnits,
        salesGrowth,
        unitsGrowth,
        upwAAA,
        upwAA,
        weeksInStockAAA,
        weeksInStockAA,
        sohAAA,
        sohAA,
        orderQuantity
      } = data;
    const timestamp = new Date().toLocaleString();
    console.log('Preparing coupon HTML for:', name, store);
    
    // Create HTML content for the coupon
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Energizer Coupon</title>
    <style>
        body { font-family: 'Helvetica', sans-serif; font-size: 14px; line-height: 1.4; background-color: #f5f5f5; margin: 0; padding: 0; }
        .coupon { width: 400px; max-width: 400px; padding: 10px; background: white; border: 2px solid #333; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin: 0 auto; }
        .header { text-align: center; font-weight: bold; margin-bottom: 15px; font-size: 18px; color: #333; }
        .divider { border-top: 2px solid #333; margin: 15px 0; }
        .section { margin: 15px 0; }
        .data-row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px; padding: 5px 0; }
        .footer { text-align: center; margin-top: 20px; margin-bottom: 0; font-size: 12px; color: #666; }
        .logo { text-align: center; margin-bottom: 15px; }
        .logo img { max-width: 200px; height: auto; }
        @media print {
            body { margin: 0; padding: 0; font-family: 'Helvetica', sans-serif; font-size: 16px; }
            .coupon { width: 70mm; max-width: 70mm; margin: 0; padding: 5px; background: white; border: none; border-radius: 0; box-shadow: none; }
            .header { text-align: center; font-weight: bold; margin-bottom: 8px; font-size: 18px; color: black; }
            .divider { border-top: 1px solid #000; margin: 8px 0; }
            .section { margin: 8px 0; }
            .data-row { display: flex; justify-content: space-between; margin: 2px 0; font-size: 14px; padding: 0; }
            .footer { text-align: center; margin-top: 10px; margin-bottom: 0; font-size: 12px; color: black; }
            .logo { text-align: center; margin-bottom: 8px; }
            .logo img { max-width: 50mm; height: auto; }
            @page { size: 70mm auto; margin: 0; }
        }
    </style>
</head>
<body>
    <div class="coupon">
        <div class="logo">
            <img src="file://${path.join(__dirname, 'receipt.png')}" alt="Energizer Logo" />
        </div>
        <div class="header">THANK YOU</div>
        <div class="divider"></div>
        <div class="section" style="text-align: center; font-size: 20px; font-weight: bold;">${name}</div>
        <div class="section" style="text-align: center; font-size: 20px; font-weight: bold;">WOOLWORTHS<br/>${store}</div>
        <div class="divider"></div>
        <div class="section" style="font-size: 14px; line-height: 1.3; text-align: center;">We appreciate you stopping by and reviewing your 2025 Penta Bin order.</div>
        
        <div class="section" style="margin-top: 15px;">
            <div style="text-align: center; font-weight: bold; margin-bottom: 10px; font-size: 16px;">2025 ENERGIZER PENTA BIN ORDER RECOMMENDATION</div>
            <div style="text-align: center; font-size: 14px; margin-bottom: 15px; line-height: 1.4;">
                Based on previous sales and stock on hand we recommend<br/>
                <strong>${store || 'Store'}</strong><br/>
                orders <strong style="font-size: 24px;">${orderQuantity || '3'}</strong> Penta Bins in 2025<br/>
                This is = <strong>${(parseInt(orderQuantity || '3') * 48)}</strong> × AA and <strong>${(parseInt(orderQuantity || '3') * 36)}</strong> × AAA
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">Store:</td>
                    <td style="padding: 3px 0; text-align: right;">${store || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">Store Number:</td>
                    <td style="padding: 3px 0; text-align: right;">${storeNumber || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">Sold 2024:</td>
                    <td style="padding: 3px 0; text-align: right;">${sold || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">Displayed 2024:</td>
                    <td style="padding: 3px 0; text-align: right;">${displayed || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333; background-color: #f0f0f0;">
                    <td colspan="2" style="padding: 5px 0; font-weight: bold; text-align: center;">MAX AA 16pk</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">SOH 10/10:</td>
                    <td style="padding: 3px 0; text-align: right;">${sohAA || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">UPW:</td>
                    <td style="padding: 3px 0; text-align: right;">${upwAA || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">
                        ${parseFloat(weeksInStockAA || '0') > 6 ? '⚠️ Check Cover' : 'COVER:'}
                    </td>
                    <td style="padding: 3px 0; text-align: right;">${parseFloat(weeksInStockAA || '0').toFixed(2)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333; background-color: #f0f0f0;">
                    <td colspan="2" style="padding: 5px 0; font-weight: bold; text-align: center;">MAX AAA 16pk</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">SOH 10/10:</td>
                    <td style="padding: 3px 0; text-align: right;">${sohAAA || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">UPW:</td>
                    <td style="padding: 3px 0; text-align: right;">${upwAAA || 'N/A'}</td>
                </tr>
                <tr style="border-bottom: 1px solid #333;">
                    <td style="padding: 3px 0; font-weight: bold;">
                        ${parseFloat(weeksInStockAAA || '0') > 6 ? '⚠️ Check Cover' : 'COVER:'}
                    </td>
                    <td style="padding: 3px 0; text-align: right;">${parseFloat(weeksInStockAAA || '0').toFixed(2)}</td>
                </tr>
            </table>
        </div>
        <div class="divider"></div>
        <div class="footer">
            <div>${role || 'User'} | ${timestamp}</div>
        </div>
    </div>
</body>
</html>`;
    
    // Save to temp file
    const tempFile = path.join(os.tmpdir(), 'energizer-coupon.html');
    fs.writeFileSync(tempFile, htmlContent);
    
    // Step 1: Show print image for 1 second only
    await mainWindow.loadFile(tempFile);
    
    setTimeout(async () => {
      try {
        // Print the coupon silently in background
        await mainWindow.webContents.print({ silent: true, printBackground: true });
        console.log('Coupon printed successfully');
        
        // Step 2: Go to thank-you screen immediately after print
        if (isDev) {
          await mainWindow.loadURL('http://127.0.0.1:3000');
        } else {
          await mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
        }
        
      } catch (printError) {
        console.error('Print error:', printError);
      }
    }, 1000);
    
    // Clean up temp file after 5 seconds
    setTimeout(() => {
      try {
        if (fs.existsSync(tempFile)) {
          fs.unlinkSync(tempFile);
        }
      } catch (cleanupError) {
        // Silent cleanup error
      }
    }, 5000);

    return { success: true, message: 'Coupon printed successfully' };
  } catch (error) {
    console.error('Printing error:', error.message);
    return { success: false, message: `Printing failed: ${error.message}` };
  }
});

// Handle stop kiosk request
ipcMain.handle('stop-kiosk', async (event) => {
  try {
    console.log('Stop kiosk request received - initiating clean shutdown...');
    
    // Give a moment for the response to be sent back
    setTimeout(() => {
      app.quit();
    }, 100);
    
    return { success: true, message: 'Kiosk stopped successfully' };
  } catch (error) {
    console.error('Stop kiosk error:', error.message);
    return { success: false, message: `Stop kiosk failed: ${error.message}` };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});