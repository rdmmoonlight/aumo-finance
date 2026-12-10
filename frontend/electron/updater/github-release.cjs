const { net } = require('electron');
const { GITHUB_OWNER, GITHUB_REPO, USER_AGENT } = require('./config.cjs');

async function fetchLatestElRelease() {
  const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`;
  const response = await net.fetch(apiUrl, {
    headers: {
      'User-Agent': USER_AGENT,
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

module.exports = {
  fetchLatestElRelease,
  pickInstallerAsset,
};
