const path = require('path');
const { app, BrowserWindow, session } = require('electron');
const { createLogger, escapeHtml } = require('./logger.cjs');
const { registerAppScheme, registerAppProtocolHandler } = require('./protocol.cjs');
const { checkForUpdatesInBackground, registerUpdaterIpc } = require('./updater.cjs');
const { registerWindowIpcHandlers, createMainWindow } = require('./window.cjs');

const PARTITION_NAME = 'persist:aumo-finance';
const APP_URL = 'app://aumo-finance/index.html';
const DEV_URL = 'http://localhost:5173';
const API_ORIGIN = 'https://aumo.onrender.com';
const APP_ORIGIN = 'app://aumo-finance';
const PRELOAD_PATH = path.join(__dirname, 'preload.cjs');
const isDev = !app.isPackaged;
// Aktifkan DevTools otomatis di build produksi: set AUMO_DEBUG=1 atau jalankan dengan --debug.
// DevTools juga selalu bisa dibuka dengan F12 atau Ctrl+Shift+I.
const AUTO_DEVTOOLS = isDev || process.env.AUMO_DEBUG === '1' || process.argv.includes('--debug');

// 1. Daftarkan custom scheme 'app' sebelum app ready
registerAppScheme();

// Pastikan folder penyimpanan userData (cookie, localStorage, cache) konsisten
const userDataDir = path.join(app.getPath('appData'), 'AumoFinance');
app.setPath('userData', userDataDir);

const { log, logFile: LOG_FILE } = createLogger(userDataDir);

process.on('uncaughtException', (err) => log('error', '[uncaughtException]', err));
process.on('unhandledRejection', (reason) => log('error', '[unhandledRejection]', reason));

function configureSessionHeaders(customSession) {
  // Izinkan cookie lintas-domain dari backend (HTTPS) & lengkapi header CORS jika belum ada
  customSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    if (details.url.startsWith(API_ORIGIN)) {
      const hasAllowOrigin = Object.keys(responseHeaders).some(
        (k) => k.toLowerCase() === 'access-control-allow-origin'
      );
      if (!hasAllowOrigin) {
        responseHeaders['Access-Control-Allow-Origin'] = [APP_ORIGIN];
        responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
        responseHeaders['Access-Control-Allow-Methods'] = ['GET,POST,PUT,PATCH,DELETE,OPTIONS'];
        responseHeaders['Access-Control-Allow-Headers'] = ['Content-Type,Authorization'];
      }
    }

    const setCookieKey = Object.keys(responseHeaders).find((k) => k.toLowerCase() === 'set-cookie');

    if (setCookieKey && Array.isArray(responseHeaders[setCookieKey])) {
      responseHeaders[setCookieKey] = responseHeaders[setCookieKey].map((cookie) => {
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
}

function openMainWindow() {
  return createMainWindow({
    partitionName: PARTITION_NAME,
    preloadPath: PRELOAD_PATH,
    isDev,
    devUrl: DEV_URL,
    appUrl: APP_URL,
    autoDevTools: AUTO_DEVTOOLS,
    log,
    escapeHtml,
    logFile: LOG_FILE,
  });
}

app.whenReady().then(async () => {
  log(
    'info',
    `[start] v${app.getVersion()} packaged=${app.isPackaged} electron=${process.versions.electron}`
  );

  const customSession = session.fromPartition(PARTITION_NAME);

  if (!isDev) {
    // Harus selesai sebelum window dibuat, dan terdaftar di session partisi
    await registerAppProtocolHandler(customSession, log);
  }

  registerUpdaterIpc();
  registerWindowIpcHandlers();
  configureSessionHeaders(customSession);
  openMainWindow();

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
    if (BrowserWindow.getAllWindows().length === 0) openMainWindow();
  });
});

app.on('child-process-gone', (_event, details) => {
  log('error', '[child-process-gone]', details);
});

app.on('before-quit', async () => {
  await session.fromPartition(PARTITION_NAME).cookies.flushStore();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
