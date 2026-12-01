const { app, BrowserWindow, session, protocol, net, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { checkForUpdatesInBackground } = require('./updater.cjs');

const PARTITION_NAME = 'persist:aumo-finance';
const DIST_DIR = path.resolve(__dirname, '../dist');
const isDev = !app.isPackaged;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// 1. Daftarkan custom scheme 'app' agar Cookie, LocalStorage, & Fetch API bekerja normal di production
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      allowServiceWorkers: true,
    },
  },
]);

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

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadURL('app://aumo-finance/index.html');
  }
}

function registerAppProtocolHandler() {
  protocol.handle('app', async (request) => {
    const url = new URL(request.url);
    let relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, '');

    if (!relativePath) {
      relativePath = 'index.html';
    }

    const candidatePath = path.resolve(DIST_DIR, relativePath);
    const isInsideDist =
      candidatePath.startsWith(DIST_DIR + path.sep) || candidatePath === DIST_DIR;

    let targetPath =
      isInsideDist && fs.existsSync(candidatePath)
        ? candidatePath
        : path.join(DIST_DIR, 'index.html');

    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }

    if (!fs.existsSync(targetPath)) {
      return net.fetch(pathToFileURL(path.join(DIST_DIR, 'index.html')).toString());
    }

    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.promises.readFile(targetPath);

    return new Response(data, {
      status: 200,
      headers: { 'Content-Type': contentType },
    });
  });
}

app.whenReady().then(() => {
  const customSession = session.fromPartition(PARTITION_NAME);

  if (!isDev) {
    registerAppProtocolHandler();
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
