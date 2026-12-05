export type GithubReleaseCheckResult = {
  status: 'up-to-date' | 'update-available' | 'error';
  currentVersion: string;
  latestVersion: string | null;
  releaseUrl: string | null;
  message: string;
};

export type ElectronAppApi = {
  getVersion: () => Promise<string>;
  checkGithubRelease: () => Promise<GithubReleaseCheckResult>;
};

declare global {
  interface Window {
    electronApp?: ElectronAppApi;
  }
}

export type GithubReleaseItem = {
  draft?: boolean;
  prerelease?: boolean;
  tag_name?: string;
  html_url?: string;
};

export const GITHUB_OWNER = 'rdmmoonlight';
export const GITHUB_REPO = 'aumo-finance';

export function parseCalVer(versionStr: string | null | undefined): number[] {
  const clean = String(versionStr || '')
    .trim()
    .replace(/^v/i, '')
    .replace(/\.EL$/i, '');
  return clean.split('.').map((num) => parseInt(num, 10) || 0);
}

export function isNewerVersion(remoteStr: string, currentStr: string): boolean {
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

export async function fetchLatestElectronReleaseForWeb(
  webVersion: string
): Promise<GithubReleaseCheckResult> {
  const defaultReleasesUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

  try {
    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=30`;
    const response = await fetch(apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('GitHub API error: HTTP 401 (akses ditolak / autentikasi gagal).');
      }
      if (response.status === 403) {
        throw new Error('GitHub API error: HTTP 403 (rate limit tercapai atau akses dibatasi).');
      }
      throw new Error(`GitHub API error: HTTP ${response.status}`);
    }

    const releases: unknown = await response.json();
    if (!Array.isArray(releases)) {
      throw new Error('Format respons rilis tidak valid.');
    }

    const latestElRelease =
      (releases as GithubReleaseItem[]).find(
        (rel) =>
          rel &&
          !rel.draft &&
          !rel.prerelease &&
          typeof rel.tag_name === 'string' &&
          rel.tag_name.endsWith('.EL')
      ) || null;

    if (!latestElRelease || !latestElRelease.tag_name) {
      return {
        status: 'up-to-date',
        currentVersion: webVersion,
        latestVersion: null,
        releaseUrl: defaultReleasesUrl,
        message: 'Belum ada rilis versi Desktop (.EL) di GitHub Releases.',
      };
    }

    const latestVersion = String(latestElRelease.tag_name).trim();
    const releaseUrl = latestElRelease.html_url || defaultReleasesUrl;

    return {
      status: 'update-available',
      currentVersion: webVersion,
      latestVersion,
      releaseUrl,
      message: `Versi Desktop terbaru: ${latestVersion}`,
    };
  } catch (err) {
    return {
      status: 'error',
      currentVersion: webVersion,
      latestVersion: null,
      releaseUrl: null,
      message:
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memeriksa rilis Desktop di GitHub.',
    };
  }
}
