const { BrowserWindow, app, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

/** @param {string} logPath @param {string} message */
function appendUpdaterLog(logPath, message) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${message}\r\n`, 'utf8');
  } catch (err) {
    console.error(
      '[Updater] Failed to write updater log:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

function exitAppCleanly() {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.destroy();
    }
  }

  setTimeout(() => {
    app.exit(0);
  }, 400);
}

/** @param {string} installerPath */
function launchInstallerAndRestart(installerPath) {
  const targetExePath = process.execPath;
  const logPath = path.join(app.getPath('userData'), 'updater-restart.log');

  appendUpdaterLog(
    logPath,
    `Memulai instalasi update. installer=${installerPath}, exec=${targetExePath}`
  );

  if (process.platform === 'win32') {
    const escapedInstaller = String(installerPath).replace(/'/g, "''");
    const escapedLog = String(logPath).replace(/'/g, "''");
    const updateExePath = path.resolve(path.dirname(targetExePath), '..', 'Update.exe');
    const escapedUpdateExe = updateExePath.replace(/'/g, "''");
    const exeFileName = path.basename(targetExePath).replace(/'/g, "''");
    const exeNameWithoutExt = path.basename(targetExePath, path.extname(targetExePath)).replace(/'/g, "''");

    const psCommand = [
      `$log = '${escapedLog}';`,
      `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menunggu proses ${exeNameWithoutExt} keluar...";`,
      `for ($i = 0; $i -lt 30; $i++) {`,
      `  if (-not (Get-Process -Name '${exeNameWithoutExt}' -ErrorAction SilentlyContinue)) { break }`,
      `  Start-Sleep -Milliseconds 300`,
      `}`,
      `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menjalankan installer: ${escapedInstaller}";`,
      `$proc = Start-Process -FilePath '${escapedInstaller}' -ArgumentList '--silent' -PassThru -Wait;`,
      `Add-Content -Path $log -Value "[$(Get-Date -Format o)] Installer selesai (ExitCode=$($proc.ExitCode)).";`,
      `Start-Sleep -Seconds 1;`,
      `if (Test-Path '${escapedUpdateExe}') {`,
      `  Add-Content -Path $log -Value "[$(Get-Date -Format o)] Menyalakan ulang via Update.exe: ${exeFileName}";`,
      `  Start-Process -FilePath '${escapedUpdateExe}' -ArgumentList '--processStart','${exeFileName}'`,
      `} else {`,
      `  Add-Content -Path $log -Value "[$(Get-Date -Format o)] Update.exe tidak ditemukan: ${escapedUpdateExe}"`,
      `}`,
    ].join(' ');

    const child = spawn(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psCommand],
      {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      }
    );

    child.on('error', (err) => {
      appendUpdaterLog(
        logPath,
        `Gagal spawn powershell.exe (${err.message}), fallback ke shell.openPath`
      );
      shell.openPath(installerPath).finally(() => exitAppCleanly());
    });

    child.unref();
    exitAppCleanly();
    return;
  }

  const child = spawn(installerPath, [], {
    detached: true,
    stdio: 'ignore',
  });
  child.on('error', (err) => {
    appendUpdaterLog(logPath, `Gagal menjalankan installer: ${err.message}`);
    console.error('[Updater] Failed to launch installer:', err.message);
  });
  child.unref();
  exitAppCleanly();
}

module.exports = {
  appendUpdaterLog,
  exitAppCleanly,
  launchInstallerAndRestart,
};
