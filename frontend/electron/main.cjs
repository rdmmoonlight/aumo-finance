const { app } = require("electron");
const { createLogger, escapeHtml } = require("./logger.cjs");
const { registerAppScheme } = require("./protocol.cjs");
const config = require("./config.cjs");
const { handleSquirrelEvent } = require("./squirrel/squirrel.cjs");
const { registerErrorHandlers } = require("./error-handlers.cjs");
const { registerAppLifecycle } = require("./lifecycle.cjs");

registerAppScheme();
app.setPath("userData", config.USER_DATA_DIR);

const { log, logFile: LOG_FILE } = createLogger(config.USER_DATA_DIR);

// Jika sedang dijalankan oleh Squirrel installer/uninstaller, hentikan startup normal
if (!handleSquirrelEvent({ setupWizardPath: config.SETUP_WIZARD_PATH, log })) {
  registerErrorHandlers({ partitionName: config.PARTITION_NAME, log });
  registerAppLifecycle({
    config,
    log,
    escapeHtml,
    logFile: LOG_FILE,
  });
}
