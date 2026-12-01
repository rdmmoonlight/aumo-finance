const { app, BrowserWindow, session, ipcMain, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const { registerAppScheme, registerAppProtocolHandler } = require('./protocol.cjs');
const { checkForUpdatesInBackground } = require('./updater.cjs');

const PARTITION_NAME = 'persist:aumo-finance';
const APP_URL = 'app://aumo-finance/index.html';
const DEV_URL = 'http://localhost:5173';
const isDev = !app.isPackaged;
// Aktifkan DevTools otomatis di build produksi: set AUMO_DEBUG=1 atau jalankan dengan --debug.
// DevTools juga selalu bisa dibuka dengan F12 atau Ctrl+Shift+I.
const AUTO_DEVTOOLS = isDev || process.env.AUMO_DEBUG === '1' || process.argv.includes('--debug');

// 1. Daftarkan custom scheme 'app' sebelum app ready
registerAppScheme();

// Pastikan folder penyimpanan userData (cookie, localStorage, cache) konsisten
app.setPath('userData', path.join(app.getPath('appData'), 'AumoFinance'));

// Log ke file agar error build produksi (.exe tanpa konsol) tetap terekam.
// Lokasi: %APPDATA%\AumoFinance\logs\main.log
const LOG_FILE = path.join(app.getPath('userData'), 'logs', 'main.log');

function formatPart(part) {
  if (typeof part === 'string') return part;
  if (part instanceof Error) return part.stack || part.message;
  try {
    return JSON.stringify(part);
  } catch {
    return String(part);
  }
}

function log(level, ...parts) {
  const line = `${new Date().toISOString()} [${level}] ${parts.map(formatPart).join(' ')}`;
  (level === 'error' ? console.error : console.log)(line);
  try {
    fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
    fs.appendFileSync(LOG_FILE, line + '\n');
  } catch {
    // Abaikan: logging tidak boleh menjatuhkan aplikasi
  }
}

process.on('uncaughtException', (err) => log('error', '[uncaughtException]', err));
process.on('unhandledRejection', (reason) => log('error', '[unhandledRejection]', reason));

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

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

// Tampilkan halaman error yang terlihat (bukan layar putih kosong)
function showLoadError(win, info) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Aumo Finance</title></head>
<body style="margin:0;padding:24px;font:14px/1.6 ui-monospace,Consolas,monospace;background:#1c1917;color:#fafaf9">
<h2 style="margin:0 0 12px;color:#fca5a5">Aplikasi gagal dimuat</h2>
<pre style="white-space:pre-wrap;word-break:break-word">${escapeHtml(info)}</pre>
<p>Log lengkap: ${escapeHtml(LOG_FILE)}</p>
<p>Tekan Ctrl+R untuk muat ulang, F12 untuk DevTools.</p>
</body></html>`;
  win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)).catch(() => {});
}

function loadApp(win) {
  const target = isDev ? DEV_URL : APP_URL;
  log('info', '[loadApp]', target);
  // Catatan: bila handler 'app://' tidak terdaftar, Electron hanya MENOLAK promise loadURL
  // (ERR_FAILED) tanpa memicu 'did-fail-load'. Karena itu penolakan ditangani di sini juga.
  return win.loadURL(target).catch((err) => {
    if (err && (err.code === 'ERR_ABORTED' || err.errno === -3)) return;
    log('error', '[loadURL gagal]', err);
    showLoadError(win, `${err && err.message ? err.message : err}\nURL: ${target}`);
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
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#09090b' : '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      partition: PARTITION_NAME,
    },
  });

  const wc = mainWindow.webContents;

  mainWindow.on('maximize', () => {
    wc.send('window:maximized-change', true);
  });

  mainWindow.on('unmaximize', () => {
    wc.send('window:maximized-change', false);
  });

  wc.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    // -3 = ERR_ABORTED (navigasi dibatalkan), bukan kegagalan sebenarnya
    if (!isMainFrame || errorCode === -3 || validatedURL.startsWith('data:')) return;
    const info = `${errorDescription} (${errorCode})\nURL: ${validatedURL}`;
    log('error', '[did-fail-load]', info);
    showLoadError(mainWindow, info);
  });

  wc.on('render-process-gone', (_event, details) => {
    log('error', '[render-process-gone]', details);
  });

  wc.on('preload-error', (_event, preloadPath, error) => {
    log('error', '[preload-error]', preloadPath, error);
  });

  // Rekam console renderer (warning/error) ke file log
  wc.on('console-message', (eventOrDetails, level, message, line, sourceId) => {
    const d =
      eventOrDetails && typeof eventOrDetails.message === 'string'
        ? eventOrDetails
        : { level, message, lineNumber: line, sourceId };
    const lvl = String(d.level);
    if (lvl === 'warning' || lvl === 'error' || lvl === '2' || lvl === '3') {
      log('renderer', `[${lvl}]`, d.message, `(${d.sourceId}:${d.lineNumber})`);
    }
  });

  wc.on('did-finish-load', () => {
    if (wc.getURL().startsWith('data:')) return;
    setTimeout(() => {
      wc.executeJavaScript('document.getElementById("root")?.childElementCount ?? -1')
        .then((count) => {
          log(count > 0 ? 'info' : 'error', `[watchdog] #root childElementCount=${count}`);
        })
        .catch((err) => log('error', '[watchdog gagal]', err));
    }, 3000);
  });

  // Pintasan keyboard (jendela tanpa frame/menu tidak punya pintasan bawaan)
  wc.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const key = String(input.key).toLowerCase();
    const ctrl = input.control || input.meta;

    if (key === 'f12' || (ctrl && input.shift && key === 'i')) {
      wc.toggleDevTools();
      event.preventDefault();
    } else if (key === 'f5' || (ctrl && key === 'r')) {
      loadApp(mainWindow);
      event.preventDefault();
    }
  });

  // DevTools dibuka SEBELUM loadURL agar tab Network merekam request dokumen & script pertama
  if (AUTO_DEVTOOLS) {
    wc.openDevTools({ mode: 'detach' });
  }

  loadApp(mainWindow);
}

app.whenReady().then(async () => {
  log('info', `[start] v${app.getVersion()} packaged=${app.isPackaged} electron=${process.versions.electron}`);

  const customSession = session.fromPartition(PARTITION_NAME);

  if (!isDev) {
    // Harus selesai sebelum window dibuat, dan terdaftar di session partisi
    await registerAppProtocolHandler(customSession, log);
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

app.on('child-process-gone', (_event, details) => {
  log('error', '[child-process-gone]', details);
});

app.on('before-quit', async () => {
  await session.fromPartition(PARTITION_NAME).cookies.flushStore();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
