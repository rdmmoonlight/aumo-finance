const { app, net, dialog, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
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

function downloadFile(url, destPath, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) {
      reject(new Error('Too many redirects'));
      return;
    }

    const request = net.request(url);
    request.setHeader('User-Agent', 'AumoFinance-Desktop-Updater');

    request.on('response', (response) => {
      if (
        response.statusCode >= 300 &&
        response.statusCode < 400 &&
        response.headers.location
      ) {
        request.abort();
        downloadFile(response.headers.location, destPath, redirectCount + 1)
          .then(resolve)
          .catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(destPath);
      let settled = false;

      const fail = (err) => {
        if (settled) return;
        settled = true;
        fileStream.destroy();
        fs.unlink(destPath, () => {});
        reject(err);
      };

      response.on('data', (chunk) => {
        if (!fileStream.write(chunk)) {
          response.pause();
          fileStream.once('drain', () => response.resume());
        }
      });

      response.on('end', () => {
        if (settled) return;
        fileStream.end();
      });

      response.on('error', fail);
      fileStream.on('error', fail);
      fileStream.on('finish', () => {
        if (settled) return;
        settled = true;
        resolve(destPath);
      });
    });

    request.on('error', reject);
    request.end();
  });
}

function pickInstallerAsset(assets = []) {
  const exeAssets = assets.filter(
    (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.exe')
  );
  if (exeAssets.length === 0) return null;

  return (
    exeAssets.find((a) => /setup|installer/i.test(a.name)) ||
    exeAssets[0]
  );
}

function launchInstallerAndQuit(installerPath) {
  const child = spawn(installerPath, ['/S'], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });

  child.on('error', (err) => {
    console.error('[Updater] Failed to launch installer:', err.message);
  });

  child.unref();

  // Beri jeda singkat agar child process installer ter-spawn sebelum app keluar
  setTimeout(() => {
    app.exit(0);
  }, 500);
}

async function checkForUpdatesInBackground(options = {}) {
  const { isDev = !app.isPackaged } = options;
  if (isDev) return;

  try {
    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`;
    const response = await net.fetch(apiUrl, {
      headers: {
        'User-Agent': 'AumoFinance-Desktop-Updater',
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) return;

    const releases = await response.json();
    if (!Array.isArray(releases)) return;

    const latestElRelease = releases.find(
      (rel) =>
        rel &&
        !rel.draft &&
        !rel.prerelease &&
        typeof rel.tag_name === 'string' &&
        rel.tag_name.endsWith('.EL')
    );

    if (!latestElRelease) return;

    const currentVersion = app.getVersion();
    const latestTag = latestElRelease.tag_name;

    if (!isNewerVersion(latestTag, currentVersion)) return;

    const exeAsset = pickInstallerAsset(latestElRelease.assets);
    if (!exeAsset || !exeAsset.browser_download_url) return;

    const safeFileName = path.basename(exeAsset.name);
    const tempInstallerPath = path.join(app.getPath('temp'), safeFileName);

    await downloadFile(exeAsset.browser_download_url, tempInstallerPath);

    const parentWindow = BrowserWindow.getFocusedWindow();
    const dialogOptions = {
      type: 'info',
      title: 'Pembaruan Tersedia',
      message: `Aumo Finance versi ${latestTag} sudah siap dipasang.`,
      detail: `Versi saat ini: v${currentVersion}.EL\nAplikasi akan menutup dan memasang pembaruan secara otomatis.`,
      buttons: ['Install, Lalu Restart Sekarang', 'Nanti Saja'],
      defaultId: 0,
      cancelId: 1,
    };

    const { response: buttonIndex } = parentWindow
      ? await dialog.showMessageBox(parentWindow, dialogOptions)
      : await dialog.showMessageBox(dialogOptions);

    if (buttonIndex === 0) {
      launchInstallerAndQuit(tempInstallerPath);
    }
  } catch (err) {
    console.error('[Updater] Background update check failed:', err.message);
  }
}

module.exports = {
  checkForUpdatesInBackground,
};
