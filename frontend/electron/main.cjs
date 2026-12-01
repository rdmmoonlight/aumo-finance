const { app, BrowserWindow, session, ipcMain } = require('electron');
const path = require('path');
const { registerAppScheme, registerAppProtocolHandler } = require('./protocol.cjs');
const { checkForUpdatesInBackground } = require('./updater.cjs');

const PARTITION_NAME = 'persist:aumo-finance';
const isDev = !app.isPackaged;

// 1. Daftarkan custom scheme 'app' sebelum app ready
registerAppScheme();

// Pastikan folder penyimpanan userData (cookie, localStorage, cache) konsisten
app.setPath('userData', path.join(app.getPath('appData'), 'AumoFinance'));

function registerWindowIpcHandlers() {
  ipcMain.on('window:minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });

  ipcMain.on('window:toggle-maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return;
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });

  ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
  });

  ipcMain.handle('window:is-maximized', (event) => {
    return BrowserWindow.fromWebContents(event.sender)?.isMaximized() ?? false;
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      partition: PARTITION_NAME,
    },
  });

  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window:maximized-change', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window:maximized-change', false);
  });

  mainWindow.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription, validatedURL) => {
      console.error('[Electron did-fail-load]', {
        errorCode,
        errorDescription,
        validatedURL,
      });
    }
  );

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error('[Electron render-process-gone]', details);
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadURL('app://aumo-finance/index.html').catch((err) => {
      console.error('[loadURL failed]', err);
    });
  }

  // Aktifkan sementara untuk melihat error/network saat build production; hapus jika sudah normal
  mainWindow.webContents.openDevTools({ mode: 'detach' });
}

app.whenReady().then(() => {
  const customSession = session.fromPartition(PARTITION_NAME);

  if (!isDev) {
    registerAppProtocolHandler(customSession);
  }

  registerWindowIpcHandlers();

  // Izinkan cookie lintas-domain dari backend (HTTPS) agar tidak diblokir kebijakan SameSite
  customSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    if (responseHeaders['set-cookie']) {
      responseHeaders['set-cookie'] = responseHeaders['set-cookie'].map((cookie) => {
        let updatedCookie = cookie.replace(/SameSite=(Lax|Strict)/gi, 'SameSite=None');
        if (!/SameSite=/i.test(updatedCookie)) {
          updatedCookie += '; SameSite=None';
        }
        if (!/Secure/i.test(updatedCookie)) {
          updatedCookie += '; Secure';
        }
        return updatedCookie;
      });
    }

    callback({ responseHeaders });
  });

  createWindow();

  // Cek update 5 detik setelah startup, lalu ulangi setiap 4 jam di background
  setTimeout(() => {
    checkForUpdatesInBackground({ isDev });
  }, 5000);

  setInterval(
    () => {
      checkForUpdatesInBackground({ isDev });
    },
    4 * 60 * 60 * 1000
  );

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', async () => {
  await session.fromPartition(PARTITION_NAME).cookies.flushStore();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
