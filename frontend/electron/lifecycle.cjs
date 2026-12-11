const path = require('path');
const { app, BrowserWindow, session } = require('electron');
const { showCustomSetupBox } = require('./squirrel/setup-wizard.cjs');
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
 *     SETUP_WIZARD_PATH: string,
 *   },
 *   log: (level: string, message: string, meta?: unknown) => void,
 *   escapeHtml: (value: string) => string,
 *   logFile: string,
 *   firstRun?: boolean,
 * }} deps
 */
function registerAppLifecycle({ config, log, escapeHtml, logFile, firstRun = false }) {
  const {
    PARTITION_NAME,
    APP_URL,
    DEV_URL,
    API_ORIGIN,
    APP_ORIGIN,
    PRELOAD_PATH,
    isDev,
    AUTO_DEVTOOLS,
    SETUP_WIZARD_PATH,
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

    let closeWizard = () => {};
    if (firstRun) {
      const wizard = await showCustomSetupBox({
        exeName: path.basename(process.execPath),
        setupWizardPath: SETUP_WIZARD_PATH,
        log,
      });
      closeWizard = wizard.closeWizard;
      if (!wizard.launchApp) {
        closeWizard();
        app.quit();
        return;
      }
    }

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
    closeWizard();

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
