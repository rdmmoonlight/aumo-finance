const { app, dialog, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const {
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  downloadFile,
  launchInstallerAndRestart,
  registerAppReleaseIpc,
} = require('./updater/index.cjs');

let isCheckingUpdate = false;

/** @param {{ manual?: boolean, isDev?: boolean }} [options={}] */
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
    const latestElRelease = await fetchLatestElRelease();
    const latestTag = latestElRelease?.tag_name;

    if (!latestElRelease || !isNewerVersion(latestTag, currentVersion)) {
      return {
        status: 'up-to-date',
        currentVersion,
        latestVersion: latestTag || currentVersion,
        message: `Aplikasi sudah menggunakan versi terbaru (v${currentVersion}.EL).`,
      };
    }

    const exeAsset = /** @type {{ name?: string | null, browser_download_url?: string } | undefined} */ (
      pickInstallerAsset(latestElRelease.assets)
    );
    if (!exeAsset?.browser_download_url) {
      throw new Error(`Installer (.exe) tidak ditemukan pada rilis ${latestTag}.`);
    }

    const safeFileName = path.basename(exeAsset.name || 'Aumo-Finance-Setup.exe');
    const tempInstallerPath = path.join(app.getPath('temp'), safeFileName);

    await downloadFile(exeAsset.browser_download_url, tempInstallerPath);

    const stat = fs.statSync(tempInstallerPath);
    if (!stat.isFile() || stat.size <= 0) {
      throw new Error('File installer yang diunduh kosong atau tidak valid.');
    }

    const parentWindow = BrowserWindow.getFocusedWindow();
    /** @type {import('electron').MessageBoxOptions} */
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
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error('[Updater] Update check failed:', errorMessage);
    return {
      status: 'error',
      message: errorMessage || 'Gagal memeriksa pembaruan.',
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
  registerAppReleaseIpc,
};
