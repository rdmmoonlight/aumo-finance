const path = require('path');
const { app } = require('electron');
const { runSquirrelUpdate } = require('./squirrel-cli.cjs');
const { showCustomSetupBox } = require('./setup-wizard.cjs');

/**
 * @param {{ setupWizardPath: string, log: (level: string, message: string, meta?: unknown) => void }} options
 * @returns {boolean}
 */
function handleSquirrelEvent({ setupWizardPath, log }) {
  if (process.platform !== 'win32') {
    return false;
  }

  const squirrelEvent = process.argv.find((arg) => arg.startsWith('--squirrel-'));
  if (!squirrelEvent) {
    return false;
  }

  const exeName = path.basename(process.execPath);

  switch (squirrelEvent) {
    case '--squirrel-install':
    case '--squirrel-updated':
      log('info', '[squirrel] event received', { squirrelEvent, exeName });
      app.whenReady().then(() => {
        showCustomSetupBox(exeName, setupWizardPath, log);
      });
      return true;

    case '--squirrel-uninstall':
      log('info', '[squirrel] uninstall event received', { exeName });
      app.whenReady().then(async () => {
        await runSquirrelUpdate(['--removeShortcut', exeName], log);
        app.quit();
      });
      return true;

    case '--squirrel-obsolete':
      log('info', '[squirrel] obsolete event received', { exeName });
      app.quit();
      return true;

    default:
      return false;
  }
}

module.exports = {
  handleSquirrelEvent,
};
