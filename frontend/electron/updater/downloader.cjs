const { net } = require('electron');
const fs = require('fs');
const { USER_AGENT } = require('./config.cjs');

/** @param {string} url @param {string} destPath */
async function downloadFile(url, destPath) {
  const response = await net.fetch(url, {
    redirect: 'follow',
    headers: {
      'User-Agent': USER_AGENT,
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

module.exports = {
  downloadFile,
};
