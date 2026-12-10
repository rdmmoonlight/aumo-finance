const { net, BrowserWindow, app, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const GITHUB_OWNER = 'rdmmoonlight';
const GITHUB_REPO = 'aumo-finance';

/** @param {string} versionStr */
function parseCalVer(versionStr) {
  const clean = String(versionStr || '')
    .trim()
    .replace(/^v/i, '')
    .replace(/\.EL$/i, '');
  return clean.split('.').map((num) => parseInt(num, 10) || 0);
}

/** @param {string} remoteStr @param {string} currentStr */
function isNewerVersion(remoteStr, currentStr) {
  const remote = parseCalVer(remoteStr);
  const current = parseCalVer(currentStr);
  const len = Math.max(remote.length, current.length);

  for (let i = 0; i < len; i++) {
    const r = remote[i] || 0;
    const c = current[i] || 0;
    if (r > c) return true;
    if (r < c) return false;
  }
  return false;
}

async function fetchLatestElRelease() {
  const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`;
  const response = await net.fetch(apiUrl, {
    headers: {
      'User-Agent': 'AumoFinance-Desktop-Updater',
      Accept: 'application/vnd.github+json',
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: HTTP ${response.status}`);
  }

  const releases = await response.json();
  if (!Array.isArray(releases)) {
    throw new Error('Format respons rilis tidak valid.');
  }

  return (
    releases.find(
      (rel) =>
        rel &&
        !rel.draft &&
        !rel.prerelease &&
        typeof rel.tag_name === 'string' &&
        rel.tag_name.endsWith('.EL')
    ) || null
  );
}

/** @param {Array<{ name?: string | null }>} [assets=[]] */
function pickInstallerAsset(assets = []) {
  const exeAssets = assets.filter(
    (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.exe')
  );
  if (exeAssets.length === 0) return null;

  return (
    exeAssets.find(
      (a) => typeof a.name === 'string' && /setup|installer/i.test(a.name)
    ) || exeAssets[0]
  );
}

/** @param {string} url @param {string} destPath */
async function downloadFile(url, destPath) {
  const response = await net.fetch(url, {
    redirect: 'follow',
    headers: {
      'User-Agent': 'AumoFinance-Desktop-Updater',
    },
  });

  if (!response.ok || !response.body) {
    throw new Error(`HTTP ${response.status}`);
  }

  const fileStream = fs.createWriteStream(destPath);
  try {
    const reader = response.body.getReader();
    /** @returns {Promise<void>} */
    const pump = () =>
      reader.read().then(({ done, value }) => {
        if (done) return;
        if (!fileStream.write(Buffer.from(value))) {
          return new Promise((resolve) => fileStream.once('drain', () => resolve(undefined))).then(pump);
        }
        return pump();
      });

    await pump();
    await new Promise((resolve, reject) => {
      fileStream.end((/** @type {Error | null} */ err) => (err ? reject(err) : resolve(undefined)));
    });
    return destPath;
  } catch (err) {
    fileStream.destroy();
    fs.unlink(destPath, () => {});
    throw err;
  }
}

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

    // Jika exec ada di ...\aumo_finance\app-26.12.32\Aumo Finance.exe,
    // maka appRootDir adalah ...\aumo_finance.
    // Jika exec sudah di ...\aumo_finance\Aumo Finance.exe, maka appRootDir adalah ...\aumo_finance.
    const currentDir = path.dirname(targetExePath);
    const appRootDir =
      path.basename(currentDir).toLowerCase().startsWith('app-')
        ? path.dirname(currentDir)
        : currentDir;

    const escapedRootDir = String(appRootDir).replace(/'/g, "''");
    const exeFileName = path.basename(targetExePath).replace(/'/g, "''");
    const exeBaseName = path
      .basename(targetExePath, path.extname(targetExePath))
      .replace(/'/g, "''");

    const psCommand = [
      `$log = '${escapedLog}';`,
      `function Write-Log([string]$m) { $line = "[$(Get-Date -Format o)] $m\`r\`n"; [System.IO.File]::AppendAllText($log, $line, [System.Text.Encoding]::UTF8) }`,
      `try {`,
      `  Write-Log "Menunggu proses ${exeBaseName} keluar...";`,
      `  for ($i = 0; $i -lt 50; $i++) {`,
      `    if (-not (Get-Process -Name '${exeBaseName}' -ErrorAction SilentlyContinue)) { break }`,
      `    Start-Sleep -Milliseconds 300`,
      `  }`,
      `  Write-Log "Menjalankan installer Squirrel (--silent): ${escapedInstaller}";`,
      `  $p = Start-Process -FilePath '${escapedInstaller}' -ArgumentList '--silent' -PassThru -Wait;`,
      `  Write-Log "Installer selesai dengan ExitCode=$($p.ExitCode).";`,
      `  Start-Sleep -Seconds 2;`,
      `  $updateExe = Join-Path '${escapedRootDir}' 'Update.exe';`,
      `  $rootExe = Join-Path '${escapedRootDir}' '${exeFileName}';`,
      `  if (Test-Path $updateExe) {`,
      `    Write-Log "Relaunch via Update.exe --processStart '${exeFileName}'";`,
      `    Start-Process -FilePath $updateExe -ArgumentList '--processStart', '${exeFileName}' -WorkingDirectory '${escapedRootDir}'`,
      `  } elseif (Test-Path $rootExe) {`,
      `    Write-Log "Relaunch via root exe: $rootExe";`,
      `    Start-Process -FilePath $rootExe -WorkingDirectory '${escapedRootDir}'`,
      `  } else {`,
      `    Write-Log "ERROR: Update.exe maupun root exe tidak ditemukan di ${escapedRootDir}"`,
      `  }`,
      `} catch {`,
      `  Write-Log "ERROR PowerShell: $($_.Exception.Message)"`,
      `}`,
    ].join(' ');

    const child = spawn(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-WindowStyle',
        'Hidden',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        psCommand,
      ],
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

function registerAppReleaseIpc() {
  ipcMain.removeHandler('app:get-version');
  ipcMain.removeHandler('app:check-github-release');

  ipcMain.handle('app:get-version', () => app.getVersion());

  ipcMain.handle('app:check-github-release', async () => {
    const currentVersion = app.getVersion();

    try {
      const latestRelease = await fetchLatestElRelease();
      if (!latestRelease) {
        return {
          status: 'up-to-date',
          currentVersion,
          latestVersion: null,
          releaseUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`,
          message: 'Belum ada rilis (.EL) di GitHub Releases.',
        };
      }

      const latestVersion = String(latestRelease.tag_name).trim();
      const releaseUrl =
        latestRelease.html_url || `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

      if (isNewerVersion(latestVersion, currentVersion)) {
        return {
          status: 'update-available',
          currentVersion,
          latestVersion,
          releaseUrl,
          message: `Rilis baru ${latestVersion} tersedia di GitHub.`,
        };
      }

      return {
        status: 'up-to-date',
        currentVersion,
        latestVersion,
        releaseUrl,
        message: 'AumoFinance sudah menggunakan versi terbaru.',
      };
    } catch (err) {
      return {
        status: 'error',
        currentVersion,
        latestVersion: null,
        releaseUrl: null,
        message: err instanceof Error ? err.message : 'Gagal memeriksa rilis GitHub.',
      };
    }
  });
}

module.exports = {
  parseCalVer,
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  downloadFile,
  launchInstallerAndRestart,
  registerAppReleaseIpc,
};
