const { protocol } = require('electron');
const path = require('path');
const fs = require('fs');

const DIST_DIR = path.resolve(__dirname, '../dist');

/** @type {Record<string, string>} */
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/** @param {number} status @param {string} body */
function textResponse(status, body) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

function registerAppScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'app',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        allowServiceWorkers: true,
      },
    },
  ]);
}

/** @param {(level: 'warn' | 'error' | 'info', ...args: unknown[]) => void} log */
function createAppRequestHandler(log) {
  /** @param {Request} request */
  return async function handleAppRequest(request) {
    try {
      const url = new URL(request.url);
      let relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, '');

      if (!relativePath) {
        relativePath = 'index.html';
      }

      const candidatePath = path.resolve(DIST_DIR, relativePath);
      const isInsideDist =
        candidatePath.startsWith(DIST_DIR + path.sep) || candidatePath === DIST_DIR;

      if (!isInsideDist) {
        log('warn', '[app://] 403 di luar dist:', request.url);
        return textResponse(403, 'Forbidden');
      }

      let targetPath = candidatePath;
      if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
        targetPath = path.join(targetPath, 'index.html');
      }

      if (!fs.existsSync(targetPath)) {
        const hasFileExtension = Boolean(path.extname(relativePath));
        if (hasFileExtension) {
          log('warn', '[app://] 404 file tidak ada:', request.url, '->', targetPath);
          return textResponse(404, 'Not Found');
        }
        targetPath = path.join(DIST_DIR, 'index.html');
      }

      if (!fs.existsSync(targetPath)) {
        log('error', '[app://] index.html tidak ditemukan di', targetPath);
        return textResponse(500, `index.html not found at ${targetPath}`);
      }

      const ext = path.extname(targetPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const data = await fs.promises.readFile(targetPath);

      return new Response(data, {
        status: 200,
        headers: { 'Content-Type': contentType },
      });
    } catch (err) {
      log('error', '[app://] handler gagal:', request.url, err instanceof Error ? err.stack : err);
      return textResponse(500, `Internal error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };
}

/**
 * @param {import('electron').Protocol} target
 * @param {string} label
 * @param {(request: Request) => Promise<Response>} handler
 * @param {(level: 'warn' | 'error' | 'info', ...args: unknown[]) => void} log
 */
async function registerOn(target, label, handler, log) {
  try {
    // Aman untuk versi Electron yang mengembalikan boolean maupun Promise<boolean>
    const alreadyHandled = await Promise.resolve(target.isProtocolHandled('app'));
    if (!alreadyHandled) {
      target.handle('app', handler);
    }
    log('info', `[app://] handler aktif di ${label}`);
  } catch (err) {
    log('error', `[app://] gagal mendaftarkan handler di ${label}:`, err instanceof Error ? err.stack : err);
  }
}

// WAJIB dipanggil (dan di-await) sebelum BrowserWindow dibuat.
// Handler harus terdaftar di session partisi yang dipakai jendela, bukan hanya di session default.
/** @param {import('electron').Session | undefined} targetSession */
async function registerAppProtocolHandler(targetSession, log = console.error) {
  const handler = createAppRequestHandler(log);

  if (targetSession) {
    await registerOn(targetSession.protocol, 'session partisi', handler, log);
  }
  await registerOn(protocol, 'session default', handler, log);
}

module.exports = {
  registerAppScheme,
  registerAppProtocolHandler,
};
