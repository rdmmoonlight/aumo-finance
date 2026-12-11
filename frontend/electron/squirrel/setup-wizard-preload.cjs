const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('setupWizard', {
  /** @param {{ createDesktopShortcut: boolean, launchApp: boolean }} options */
  finish: (options) => ipcRenderer.invoke('setup-wizard:finish', options),
  cancel: () => ipcRenderer.send('setup-wizard:cancel'),
});
