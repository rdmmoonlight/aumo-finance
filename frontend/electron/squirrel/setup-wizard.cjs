const { spawn } = require('child_process');
const { app, BrowserWindow, ipcMain } = require('electron');
const { runSquirrelUpdate } = require('./squirrel-cli.cjs');

/**
 * @param {string} exeName
 * @param {string} setupWizardPath
 * @param {(level: string, message: string, meta?: unknown) => void} log
 */
function showCustomSetupBox(exeName, setupWizardPath, log) {
  const setupWin = new BrowserWindow({
    width: 460,
    height: 320,
    resizable: false,
    frame: false,
    center: true,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  setupWin.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    log('error', '[squirrel] failed to load setup wizard', {
      errorCode,
      errorDescription,
      validatedURL,
      setupWizardPath,
    });
  });

  setupWin.loadFile(setupWizardPath);

  setupWin.once('ready-to-show', () => {
    setupWin.show();
    setupWin.focus();
  });

  ipcMain.once('finish-setup', async (_event, options) => {
    const createDesktop = Boolean(options && options.createDesktopShortcut);
    const launchApp = Boolean(options && options.launchApp);
    const locations = createDesktop ? ['StartMenu', 'Desktop'] : ['StartMenu'];

    await runSquirrelUpdate(
      [`--createShortcut=${exeName}`, `--shortcut-locations=${locations.join(',')}`],
      log
    );

    if (setupWin && !setupWin.isDestroyed()) {
      setupWin.close();
    }

    if (launchApp) {
      log('info', '[squirrel] launching app after setup');
      const child = spawn(process.execPath, [], {
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
    }

    app.quit();
  });
}

module.exports = {
  showCustomSetupBox,
};
