const { protocol } = require('electron');
const path = require('path');
const fs = require('fs');

const DIST_DIR = path.resolve(__dirname, '../dist');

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

async function handleAppRequest(request) {
  const url = new URL(request.url);
  let relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, '');

  if (!relativePath) {
    relativePath = 'index.html';
  }

  const candidatePath = path.resolve(DIST_DIR, relativePath);
  const isInsideDist = candidatePath.startsWith(DIST_DIR + path.sep) || candidatePath === DIST_DIR;

  if (!isInsideDist) {
    return new Response('Forbidden', { status: 403 });
  }

  let targetPath = candidatePath;
  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, 'index.html');
  }

  if (!fs.existsSync(targetPath)) {
    const hasFileExtension = Boolean(path.extname(relativePath));
    if (hasFileExtension) {
      return new Response('Not Found', { status: 404 });
    }
    targetPath = path.join(DIST_DIR, 'index.html');
  }

  if (!fs.existsSync(targetPath)) {
    return new Response(`index.html not found at ${targetPath}`, { status: 500 });
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = await fs.promises.readFile(targetPath);

  return new Response(data, {
    status: 200,
    headers: { 'Content-Type': contentType },
  });
}

function registerAppProtocolHandler(targetSession) {
  // Daftarkan di custom partition session (wajib karena BrowserWindow pakai partition!)
  if (targetSession && !targetSession.protocol.isProtocolHandled('app')) {
    targetSession.protocol.handle('app', handleAppRequest);
  }

  // Daftarkan juga di default protocol sebagai fallback
  if (!protocol.isProtocolHandled('app')) {
    protocol.handle('app', handleAppRequest);
  }
}

module.exports = {
  registerAppScheme,
  registerAppProtocolHandler,
};
