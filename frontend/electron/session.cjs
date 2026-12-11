const { URL } = require('node:url');

/**
 * Mengonfigurasi header respons pada session Electron secara aman.
 *
 * @param {import('electron').Session} customSession
 * @param {{ apiOrigin: string, appOrigin?: string, forceSameSiteNone?: boolean }} options
 */
function configureSessionHeaders(customSession, { apiOrigin, appOrigin, forceSameSiteNone = false }) {
  if (!customSession || !customSession.webRequest) {
    throw new Error('customSession dengan webRequest yang valid wajib diberikan.');
  }

  const expectedApiOrigin = new URL(apiOrigin).origin;
  const normalizedAppOrigin = appOrigin ? new URL(appOrigin).origin : null;

  customSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    let requestUrl;
    try {
      requestUrl = new URL(details.url);
    } catch {
      callback({ responseHeaders });
      return;
    }

    if (requestUrl.origin === expectedApiOrigin) {
      const allowOriginKeys = Object.keys(responseHeaders).filter(
        (k) => k.toLowerCase() === 'access-control-allow-origin'
      );
      const hasAllowCreds = Object.keys(responseHeaders).some(
        (k) => k.toLowerCase() === 'access-control-allow-credentials'
      );

      const existingAllowOrigin =
        allowOriginKeys.length > 0 ? responseHeaders[allowOriginKeys[0]]?.[0] : undefined;

      // Hindari menggabungkan wildcard '*' dengan kredensial
      if (!existingAllowOrigin && normalizedAppOrigin) {
        responseHeaders['Access-Control-Allow-Origin'] = [normalizedAppOrigin];
        if (!hasAllowCreds) {
          responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
        }
      } else if (existingAllowOrigin && existingAllowOrigin !== '*' && !hasAllowCreds) {
        responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
      }

      if (forceSameSiteNone) {
        const isSecureContext =
          requestUrl.protocol === 'https:' ||
          requestUrl.hostname === 'localhost' ||
          requestUrl.hostname === '127.0.0.1';

        const setCookieKeys = Object.keys(responseHeaders).filter(
          (k) => k.toLowerCase() === 'set-cookie'
        );

        for (const key of setCookieKeys) {
          if (!Array.isArray(responseHeaders[key])) {
            continue;
          }

          responseHeaders[key] = responseHeaders[key].map((rawCookie) => {
            let updated = rawCookie.replace(/;\s*SameSite=(Lax|Strict|None)/gi, '');

            if (isSecureContext) {
              updated += '; SameSite=None';
              if (!/;\s*Secure\b/i.test(updated)) {
                updated += '; Secure';
              }
            } else {
              // Pada HTTP non-localhost, SameSite=Lax lebih aman daripada SameSite=None tanpa Secure
              updated += '; SameSite=Lax';
            }

            return updated;
          });
        }
      }
    }

    callback({ responseHeaders });
  });
}

module.exports = {
  configureSessionHeaders,
};
