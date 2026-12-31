const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('andromeda', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (c) => ipcRenderer.invoke('config:save', c)
});
