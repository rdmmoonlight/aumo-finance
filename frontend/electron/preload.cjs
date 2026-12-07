// preload.cjs
const { contextBridge, ipcRenderer } = require('electron');

/** @typedef {(isMaximized: boolean) => void} MaximizedChangeCallback */

contextBridge.exposeInMainWorld('electronWindow', {
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  /** @param {MaximizedChangeCallback} callback @returns {() => void} */
  onMaximizedChange: (/** @type {MaximizedChangeCallback} */ callback) => {
    /** @type {(event: unknown, isMaximized: boolean) => void} */
    const subscription = (_event, isMaximized) => callback(isMaximized);
    ipcRenderer.on('window:maximized-change', subscription);
    return () => ipcRenderer.removeListener('window:maximized-change', subscription);
  },
});

contextBridge.exposeInMainWorld('electronUpdater', {
  checkForUpdates: () => ipcRenderer.invoke('updater:check-manual'),
});

contextBridge.exposeInMainWorld('electronApp', {
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  checkGithubRelease: () => ipcRenderer.invoke('app:check-github-release'),
});
