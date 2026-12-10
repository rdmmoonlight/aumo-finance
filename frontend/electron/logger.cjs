const path = require('path');
const fs = require('fs');

/** @param {string} userDataPath */
function createLogger(userDataPath) {
  const logFile = path.join(userDataPath, 'logs', 'main.log');

  /** @param {string} level @param {...unknown} parts */
  function log(level, ...parts) {
    const line = `${new Date().toISOString()} [${level}] ${parts.map(formatPart).join(' ')}`;
    (level === 'error' ? console.error : console.log)(line);
    try {
      fs.mkdirSync(path.dirname(logFile), { recursive: true });
      fs.appendFileSync(logFile, line + '\n');
    } catch {
      // Abaikan: logging tidak boleh menjatuhkan aplikasi
    }
  }

  return { log, logFile };
}

/** @param {unknown} part */
function formatPart(part) {
  if (typeof part === 'string') return part;
  if (part instanceof Error) return part.stack || part.message;
  try {
    return JSON.stringify(part);
  } catch {
    return String(part);
  }
}

/** @param {unknown} value */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = {
  createLogger,
  escapeHtml,
};
