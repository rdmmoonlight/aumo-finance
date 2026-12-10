const { app, ipcMain } = require('electron');
const { GITHUB_OWNER, GITHUB_REPO } = require('./config.cjs');
const { isNewerVersion } = require('./version.cjs');
const { fetchLatestElRelease } = require('./github-release.cjs');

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
  registerAppReleaseIpc,
};
