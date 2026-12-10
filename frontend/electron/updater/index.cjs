const { parseCalVer, isNewerVersion } = require('./version.cjs');
const { fetchLatestElRelease, pickInstallerAsset } = require('./github-release.cjs');
const { downloadFile } = require('./downloader.cjs');
const { launchInstallerAndRestart } = require('./restart-runner.cjs');
const { registerAppReleaseIpc } = require('./ipc.cjs');

module.exports = {
  parseCalVer,
  isNewerVersion,
  fetchLatestElRelease,
  pickInstallerAsset,
  downloadFile,
  launchInstallerAndRestart,
  registerAppReleaseIpc,
};
