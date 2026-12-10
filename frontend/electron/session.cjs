/**
 * @param {import('electron').Session} customSession
 * @param {{ apiOrigin: string, appOrigin: string }} origins
 */
function configureSessionHeaders(customSession, { apiOrigin, appOrigin }) {
  customSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders };

    if (details.url.startsWith(apiOrigin)) {
      const hasAllowOrigin = Object.keys(responseHeaders).some(
        (k) => k.toLowerCase() === 'access-control-allow-origin'
      );
      if (!hasAllowOrigin) {
        responseHeaders['Access-Control-Allow-Origin'] = [appOrigin];
        responseHeaders['Access-Control-Allow-Credentials'] = ['true'];
        responseHeaders['Access-Control-Allow-Methods'] = ['GET,POST,PUT,PATCH,DELETE,OPTIONS'];
        responseHeaders['Access-Control-Allow-Headers'] = ['Content-Type,Authorization'];
      }
    }

    const setCookieKey = Object.keys(responseHeaders).find((k) => k.toLowerCase() === 'set-cookie');

    if (setCookieKey && Array.isArray(responseHeaders[setCookieKey])) {
      responseHeaders[setCookieKey] = responseHeaders[setCookieKey].map((cookie) => {
        let updatedCookie = cookie.replace(/SameSite=(Lax|Strict)/gi, 'SameSite=None');
        if (!/SameSite=/i.test(updatedCookie)) {
          updatedCookie += '; SameSite=None';
        }
        if (!/Secure/i.test(updatedCookie)) {
          updatedCookie += '; Secure';
        }
        return updatedCookie;
      });
    }

    callback({ responseHeaders });
  });
}

module.exports = {
  configureSessionHeaders,
};
