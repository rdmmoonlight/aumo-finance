const { net, BrowserWindow, app } = require('electron');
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

function launchInstallerAndRestart(installerPath) {
  const targetExePath = process.execPath;

  if (process.platform === 'win32') {
    // Skrip menunggu proses aplikasi benar-benar berhenti, memasang secara senyap,
    // lalu membuka kembali aplikasi dari lokasi yang sama.
    const psCommand = [
      `Wait-Process -Id ${process.pid} -Timeout 30 -ErrorAction SilentlyContinue`,
      `Start-Sleep -Milliseconds 1500`,
      `$p = Start-Process -FilePath ${psQuote(installerPath)} -ArgumentList '/S' -PassThru -Wait`,
      `Start-Sleep -Milliseconds 1500`,
      `if (Test-Path ${psQuote(targetExePath)}) { Start-Process -FilePath ${psQuote(targetExePath)} }`,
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
    app.quit();
  }, 300);

  // Pastikan proses benar-benar berhenti agar installer tidak terblokir.
  setTimeout(() => {
    app.exit(0);
  }, 3000);
}

module.exports = {
  parseCalVer,
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  downloadFile,
  launchInstallerAndRestart,
};
