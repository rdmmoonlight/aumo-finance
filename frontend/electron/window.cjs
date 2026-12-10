const { BrowserWindow, ipcMain, nativeTheme } = require('electron');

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
/**
 * @param {BrowserWindow} win
 * @param {string} info
 * @param {{ escapeHtml: (value: string) => string, logFile: string }} options
 */
function showLoadError(win, info, { escapeHtml, logFile }) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Aumo Finance</title></head>
<body style="margin:0;padding:24px;font:14px/1.6 ui-monospace,Consolas,monospace;background:#1c1917;color:#fafaf9">
<h2 style="margin:0 0 12px;color:#fca5a5">Aplikasi gagal dimuat</h2>
<pre style="white-space:pre-wrap;word-break:break-word">${escapeHtml(info)}</pre>
<p>Log lengkap: ${escapeHtml(logFile)}</p>
<p>Tekan Ctrl+R untuk muat ulang, F12 untuk DevTools.</p>
</body></html>`;
  win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)).catch(() => {});
}

/** @param {BrowserWindow} win */
/**
 * @param {BrowserWindow} win
 * @param {{ isDev: boolean, devUrl: string, appUrl: string, log: (...args: any[]) => void, escapeHtml: (value: string) => string, logFile: string }} options
 */
function loadApp(win, { isDev, devUrl, appUrl, log, escapeHtml, logFile }) {
  const target = isDev ? devUrl : appUrl;
  log('info', '[loadApp]', target);
  // Catatan: bila handler 'app://' tidak terdaftar, Electron hanya MENOLAK promise loadURL
  // (ERR_FAILED) tanpa memicu 'did-fail-load'. Karena itu penolakan ditangani di sini juga.
  return win.loadURL(target).catch((err) => {
    if (err && (err.code === 'ERR_ABORTED' || err.errno === -3)) return;
    log('error', '[loadURL gagal]', err);
    showLoadError(win, `${err && err.message ? err.message : err}\nURL: ${target}`, {
      escapeHtml,
      logFile,
    });
  });
}

/**
 * @param {{ partitionName: string, preloadPath: string, isDev: boolean, devUrl: string, appUrl: string, autoDevTools: boolean, log: (...args: any[]) => void, escapeHtml: (value: string) => string, logFile: string }} options
 */
function createMainWindow({
  partitionName,
  preloadPath,
  isDev,
  devUrl,
  appUrl,
  autoDevTools,
  log,
  escapeHtml,
  logFile,
}) {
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
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      partition: partitionName,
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
    showLoadError(mainWindow, info, { escapeHtml, logFile });
  });

  wc.on('render-process-gone', (_event, details) => {
    log('error', '[render-process-gone]', details);
  });

  wc.on('preload-error', (_event, preloadPathErr, error) => {
    log('error', '[preload-error]', preloadPathErr, error);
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

  const loadOpts = { isDev, devUrl, appUrl, log, escapeHtml, logFile };

  // Pintasan keyboard (jendela tanpa frame/menu tidak punya pintasan bawaan)
  wc.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const key = String(input.key).toLowerCase();
    const ctrl = input.control || input.meta;

    if (key === 'f12' || (ctrl && input.shift && key === 'i')) {
      wc.toggleDevTools();
      event.preventDefault();
    } else if (key === 'f5' || (ctrl && key === 'r')) {
      loadApp(mainWindow, loadOpts);
      event.preventDefault();
    }
  });

  // DevTools dibuka SEBELUM loadURL agar tab Network merekam request dokumen & script pertama
  if (autoDevTools) {
    wc.openDevTools({ mode: 'detach' });
  }

  loadApp(mainWindow, loadOpts);
  return mainWindow;
}

module.exports = {
  registerWindowIpcHandlers,
  createMainWindow,
};
