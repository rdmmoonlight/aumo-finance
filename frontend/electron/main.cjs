const { app } = require('electron');
const config = require('./config.cjs');
const { createLogger, escapeHtml } = require('./logger.cjs');
const { registerAppScheme } = require('./protocol.cjs');
const { handleSquirrelEvent, isSquirrelFirstRun } = require('./squirrel/squirrel.cjs');
const { registerErrorHandlers } = require('./error-handlers.cjs');
const { registerAppLifecycle } = require('./lifecycle.cjs');

// 1. Atur userData & logger lebih awal agar log saat event Squirrel tetap terekam
app.setPath('userData', config.USER_DATA_DIR);
const { log, logFile: LOG_FILE } = createLogger(config.USER_DATA_DIR);

// 2. Tangani event Squirrel paling awal sebelum mendaftarkan scheme atau lifecycle aplikasi
const isSquirrelEvent = handleSquirrelEvent({
  setupWizardPath: config.SETUP_WIZARD_PATH,
  log,
});

if (!isSquirrelEvent) {
  registerAppScheme();
  registerErrorHandlers({ partitionName: config.PARTITION_NAME, log });
  registerAppLifecycle({
    config,
    log,
    escapeHtml,
    logFile: LOG_FILE,
    firstRun: isSquirrelFirstRun(),
  });
}
