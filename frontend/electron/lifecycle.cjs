const { app, BrowserWindow, session } = require('electron');
const { registerAppProtocolHandler } = require('./protocol.cjs');
const {
  checkForUpdatesInBackground,
  registerUpdaterIpc,
  registerAppReleaseIpc,
} = require('./updater.cjs');
const { registerWindowIpcHandlers, createMainWindow } = require('./window.cjs');
const { configureSessionHeaders } = require('./session.cjs');

/**
 * @param {{
 *   config: {
 *     PARTITION_NAME: string,
 *     APP_URL: string,
 *     DEV_URL: string,
 *     API_ORIGIN: string,
 *     APP_ORIGIN: string,
 *     PRELOAD_PATH: string,
 *     isDev: boolean,
 *     AUTO_DEVTOOLS: boolean,
 *   },
 *   log: (level: string, message: string, meta?: unknown) => void,
 *   escapeHtml: (value: string) => string,
 *   logFile: string,
 * }} deps
 */
function registerAppLifecycle({ config, log, escapeHtml, logFile }) {
  const {
    PARTITION_NAME,
    APP_URL,
    DEV_URL,
    API_ORIGIN,
    APP_ORIGIN,
    PRELOAD_PATH,
    isDev,
    AUTO_DEVTOOLS,
  } = config;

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
      logFile,
    });
  }

  app.whenReady().then(async () => {
    log(
      'info',
      `[start] v${app.getVersion()} packaged=${app.isPackaged} electron=${process.versions.electron}`
    );

    const customSession = session.fromPartition(PARTITION_NAME);

    if (!isDev) {
      await registerAppProtocolHandler(customSession, log);
    }

    registerUpdaterIpc();
    registerAppReleaseIpc();
    registerWindowIpcHandlers();
    configureSessionHeaders(customSession, {
      apiOrigin: API_ORIGIN,
      appOrigin: APP_ORIGIN,
    });
    openMainWindow();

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

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}

module.exports = {
  registerAppLifecycle,
};
