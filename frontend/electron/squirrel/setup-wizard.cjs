const path = require('path');
const { BrowserWindow, ipcMain } = require('electron');
const { runSquirrelUpdate } = require('./squirrel-cli.cjs');

const CH_FINISH = 'setup-wizard:finish';
const CH_CANCEL = 'setup-wizard:cancel';

/**
 * Wizard pasca-instalasi (dijalankan pada `--squirrel-firstrun`, bukan pada hook
 * install/updated yang dibatasi ~15 detik oleh Squirrel).
 * @param {{
 *   exeName: string,
 *   setupWizardPath: string,
 *   log: (level: string, message: string, meta?: unknown) => void,
 * }} deps
 * @returns {Promise<{ launchApp: boolean, closeWizard: () => void }>}
 */
function showCustomSetupBox({ exeName, setupWizardPath, log }) {
  return new Promise((resolve) => {
    const win = new BrowserWindow({
      width: 460,
      height: 320,
      resizable: false,
      frame: false,
      center: true,
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'setup-wizard-preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });
    const closeWizard = () => {
      if (!win.isDestroyed()) win.close();
    };
    let settled = false;
    /** @param {boolean} launchApp */
    const settle = (launchApp) => {
      if (settled) return;
      settled = true;
      ipcMain.removeHandler(CH_FINISH);
      ipcMain.removeAllListeners(CH_CANCEL);
      resolve({ launchApp, closeWizard });
    };

    win.webContents.on('did-fail-load', (_e, errorCode, errorDescription, validatedURL) => {
      log('error', '[squirrel] failed to load setup wizard', {
        errorCode,
        errorDescription,
        validatedURL,
        setupWizardPath,
      });
      closeWizard();
      settle(true); // wizard gagal: aplikasi tetap dibuka
    });

    ipcMain.removeHandler(CH_FINISH);
    ipcMain.handle(CH_FINISH, async (event, options) => {
      if (event.sender !== win.webContents) return false;
      const desktop = Boolean(options && options.createDesktopShortcut);
      const args = desktop
        ? [`--createShortcut=${exeName}`, '--shortcut-locations=StartMenu,Desktop']
        : [`--removeShortcut=${exeName}`, '--shortcut-locations=Desktop'];
      await runSquirrelUpdate(args, log);
      settle(Boolean(options && options.launchApp));
      return true;
    });
    ipcMain.on(CH_CANCEL, (event) => {
      if (event.sender === win.webContents) closeWizard();
    });

    win.on('closed', () => settle(false));
    win.once('ready-to-show', () => {
      win.show();
      win.focus();
    });
    win.loadFile(setupWizardPath);
  });
}

module.exports = {
  showCustomSetupBox,
};
