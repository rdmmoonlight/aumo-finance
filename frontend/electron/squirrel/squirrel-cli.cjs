const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

/**
 * @param {string[]} args
 * @param {(level: string, message: string, meta?: unknown) => void} log
 * @returns {Promise<void>}
 */
function runSquirrelUpdate(args, log) {
  return new Promise((resolve) => {
    const updateExe = path.resolve(path.dirname(process.execPath), '..', 'Update.exe');

    if (!fs.existsSync(updateExe)) {
      log('warn', '[squirrel] Update.exe not found', { updateExe, args });
      resolve();
      return;
    }

    log('info', '[squirrel] running Update.exe', { updateExe, args });

    const child = spawn(updateExe, args, {
      detached: true,
      windowsHide: true,
      stdio: 'ignore',
    });
    child.unref();

    child.on('error', (err) => {
      log('error', '[squirrel] Update.exe error', err);
      resolve();
    });

    child.on('close', (code) => {
      log('info', '[squirrel] Update.exe exited', { code });
      resolve();
    });
  });
}

module.exports = {
  runSquirrelUpdate,
};
