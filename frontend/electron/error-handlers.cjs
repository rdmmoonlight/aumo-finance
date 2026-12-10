const { app, session } = require('electron');

/**
 * @param {{ partitionName: string, log: (level: string, message: string, meta?: unknown) => void }} options
 */
function registerErrorHandlers({ partitionName, log }) {
  process.on('uncaughtException', (err) => log('error', '[uncaughtException]', err));
  process.on('unhandledRejection', (reason) => log('error', '[unhandledRejection]', reason));

  app.on('child-process-gone', (_event, details) => {
    log('error', '[child-process-gone]', details);
  });

  app.on('before-quit', async () => {
    await session.fromPartition(partitionName).cookies.flushStore();
  });
}

module.exports = {
  registerErrorHandlers,
};
