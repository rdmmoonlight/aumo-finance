const { net, BrowserWindow, app, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const GITHUB_OWNER = 'rdmmoonlight';
const GITHUB_REPO = 'aumo-finance';

function parseCalVer(versionStr) {
  const clean = String(versionStr || '')
    .trim()
    .replace(/^v/i, '')
    .replace(/\.EL$/i, '');
  return clean.split('.').map((num) => parseInt(num, 10) || 0);
}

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

function pickInstallerAsset(assets = []) {
  const exeAssets = assets.filter(
    (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.exe')
  );
  if (exeAssets.length === 0) return null;

  return exeAssets.find((a) => /setup|installer/i.test(a.name)) || exeAssets[0];
}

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
    const pump = () =>
      reader.read().then(({ done, value }) => {
        if (done) return;
        if (!fileStream.write(Buffer.from(value))) {
          return new Promise((resolve) => fileStream.once('drain', resolve)).then(pump);
        }
        return pump();
      });

    await pump();
    await new Promise((resolve, reject) => {
      fileStream.end((err) => (err ? reject(err) : resolve()));
    });
    return destPath;
  } catch (err) {
    fileStream.destroy();
    fs.unlink(destPath, () => {});
    throw err;
  }
}

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function appendUpdaterLog(logPath, message) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${message}\r\n`, 'utf8');
  } catch (err) {
    console.error('[Updater] Failed to write updater log:', err.message);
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

function launchInstallerAndRestart(installerPath) {
  const targetExePath = process.execPath;

  if (process.platform === 'win32') {
    const logPath = path.join(app.getPath('userData'), 'updater-restart.log');
    const scriptPath = path.join(app.getPath('temp'), `aumo-update-${Date.now()}.ps1`);
    const exeName = path.basename(targetExePath, '.exe');
    const needsAdmin = /\\Program Files/i.test(targetExePath);

    appendUpdaterLog(
      logPath,
      `Node menyiapkan updater. installer=${installerPath}, exec=${targetExePath}, script=${scriptPath}, needsAdmin=${needsAdmin}`
    );

    const startInstallerLine = needsAdmin
      ? `  $p = Start-Process -FilePath $installer -ArgumentList '/S' -Verb RunAs -PassThru -Wait`
      : `  $p = Start-Process -FilePath $installer -ArgumentList '/S' -PassThru -Wait`;

    const psScript = [
      `$ErrorActionPreference = 'Continue'`,
      `$logFile = ${psQuote(logPath)}`,
      `$installer = ${psQuote(installerPath)}`,
      `$appExe = ${psQuote(targetExePath)}`,
      `$exeName = ${psQuote(exeName)}`,
      `$targetPid = ${process.pid}`,
      `function Write-Log([string]$m) { Add-Content -LiteralPath $logFile -Value ("[{0}] {1}" -f (Get-Date -Format s), $m) }`,
      `Write-Log "PowerShell aktif, menunggu aplikasi (PID $targetPid) berhenti"`,
      `Wait-Process -Id $targetPid -Timeout 30 -ErrorAction SilentlyContinue`,
      `Start-Sleep -Seconds 2`,
      `Get-Process -Name $exeName -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue`,
      `Start-Sleep -Seconds 1`,
      `if (-not (Test-Path -LiteralPath $installer)) { Write-Log "installer tidak ditemukan: $installer"; exit 1 }`,
      `Write-Log "menjalankan installer: $installer"`,
      `try {`,
      startInstallerLine,
      `  Write-Log ("installer selesai, exit code " + $p.ExitCode)`,
      `} catch {`,
      `  Write-Log ("gagal menjalankan installer: " + $_.Exception.Message)`,
      `  exit 1`,
      `}`,
      `Start-Sleep -Seconds 2`,
      `$running = Get-Process -Name $exeName -ErrorAction SilentlyContinue`,
      `if (-not $running) {`,
      `  if (Test-Path -LiteralPath $appExe) {`,
      `    Write-Log "membuka kembali aplikasi: $appExe"`,
      `    Start-Process -FilePath $appExe`,
      `  } else {`,
      `    Write-Log "exe tidak ditemukan setelah install: $appExe"`,
      `  }`,
      `} else {`,
      `  Write-Log "aplikasi sudah terbuka otomatis oleh installer"`,
      `}`,
      `Remove-Item -LiteralPath $PSCommandPath -Force -ErrorAction SilentlyContinue`,
    ].join('\r\n');

    fs.writeFileSync(scriptPath, psScript, 'utf8');

    const child = spawn(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', scriptPath],
      {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      }
    );

    child.on('error', (err) => {
      appendUpdaterLog(logPath, `Gagal spawn powershell.exe (${err.message}), fallback ke shell.openPath`);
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
