const { app, net, dialog, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const GITHUB_OWNER = 'rdmmoonlight';
const GITHUB_REPO = 'aumo-finance';

let isCheckingUpdate = false;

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
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!fileStream.write(Buffer.from(value))) {
        await new Promise((resolve) => fileStream.once('drain', resolve));
      }
    }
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

function pickInstallerAsset(assets = []) {
  const exeAssets = assets.filter(
    (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.exe')
  );
  if (exeAssets.length === 0) return null;

  return exeAssets.find((a) => /setup|installer/i.test(a.name)) || exeAssets[0];
}

function launchInstallerAndRestart(installerPath) {
  const appExePath = process.execPath;

  if (process.platform === 'win32') {
    const psCommand = [
      `Start-Process -FilePath "${installerPath.replace(/"/g, '""')}" -ArgumentList "/S" -PassThru -Wait`,
      `Start-Sleep -Seconds 2`,
      `Start-Process -FilePath "${appExePath.replace(/"/g, '""')}"`,
    ].join('; ');

    const child = spawn(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', psCommand],
      {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      }
    );

    child.on('error', (err) => {
      console.error('[Updater] Failed to launch installer/restarter:', err.message);
    });

    child.unref();
  } else {
    const child = spawn(installerPath, [], {
      detached: true,
      stdio: 'ignore',
    });
    child.on('error', (err) => {
      console.error('[Updater] Failed to launch installer:', err.message);
    });
    child.unref();
  }

  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.destroy();
    }
  }

  setTimeout(() => {
    app.exit(0);
  }, 400);
}

async function checkForUpdates(options = {}) {
  const { manual = false, isDev = !app.isPackaged } = options;

  if (!manual && isDev) {
    return { status: 'skipped', message: 'Mode pengembangan.' };
  }

  if (isCheckingUpdate) {
    return { status: 'busy', message: 'Pengecekan pembaruan sedang berjalan.' };
  }

  isCheckingUpdate = true;

  try {
    const currentVersion = app.getVersion();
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

    const latestElRelease = releases.find(
      (rel) =>
        rel &&
        !rel.draft &&
        !rel.prerelease &&
        typeof rel.tag_name === 'string' &&
        rel.tag_name.endsWith('.EL')
    );

    const latestTag = latestElRelease?.tag_name;

    if (!latestElRelease || !isNewerVersion(latestTag, currentVersion)) {
      return {
        status: 'up-to-date',
        currentVersion,
        latestVersion: latestTag || currentVersion,
        message: `Aplikasi sudah menggunakan versi terbaru (v${currentVersion}.EL).`,
      };
    }

    const exeAsset = pickInstallerAsset(latestElRelease.assets);
    if (!exeAsset || !exeAsset.browser_download_url) {
      throw new Error(`Installer (.exe) tidak ditemukan pada rilis ${latestTag}.`);
    }

    const safeFileName = path.basename(exeAsset.name);
    const tempInstallerPath = path.join(app.getPath('temp'), safeFileName);

    await downloadFile(exeAsset.browser_download_url, tempInstallerPath);

    const parentWindow = BrowserWindow.getFocusedWindow();
    const dialogOptions = {
      type: 'info',
      title: 'Pembaruan Tersedia',
      message: `Aumo Finance versi ${latestTag} sudah siap dipasang.`,
      detail: `Versi saat ini: v${currentVersion}.EL\nAplikasi akan menutup, memasang pembaruan, lalu membuka kembali secara otomatis.`,
      buttons: ['Install, Lalu Restart Sekarang', 'Nanti Saja'],
      defaultId: 0,
      cancelId: 1,
    };

    const { response: buttonIndex } = parentWindow
      ? await dialog.showMessageBox(parentWindow, dialogOptions)
      : await dialog.showMessageBox(dialogOptions);

    if (buttonIndex === 0) {
      launchInstallerAndRestart(tempInstallerPath);
      return {
        status: 'installing',
        version: latestTag,
        message: `Memasang pembaruan ${latestTag}...`,
      };
    }

    return {
      status: 'postponed',
      version: latestTag,
      message: `Pembaruan ${latestTag} ditunda.`,
    };
  } catch (err) {
    console.error('[Updater] Update check failed:', err.message);
    return {
      status: 'error',
      message: err.message || 'Gagal memeriksa pembaruan.',
    };
  } finally {
    isCheckingUpdate = false;
  }
}

function checkForUpdatesInBackground(options = {}) {
  return checkForUpdates({ ...options, manual: false });
}

function registerUpdaterIpc() {
  ipcMain.removeHandler('updater:check-manual');
  ipcMain.handle('updater:check-manual', async () => {
    return checkForUpdates({ manual: true });
  });
}

module.exports = {
  checkForUpdates,
  checkForUpdatesInBackground,
  registerUpdaterIpc,
};
