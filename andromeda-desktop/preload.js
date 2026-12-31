const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('andromeda', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (c) => ipcRenderer.invoke('config:save', c),
  getWorkspace: () => ipcRenderer.invoke('workspace:get'),
  chooseFolder: () => ipcRenderer.invoke('workspace:choose'),
  sendPrompt: (text) => ipcRenderer.invoke('prompt:send', text),
  approvePlan: (version) => ipcRenderer.invoke('plan:approve', version),
  requestPlanChanges: (payload) => ipcRenderer.invoke('plan:change', payload),
  runCheck: (cmd) => ipcRenderer.invoke('check:run', cmd),
  testConnections: () => ipcRenderer.invoke('connections:test'),
  listNotes: () => ipcRenderer.invoke('notes:list'),
  saveNote: (note) => ipcRenderer.invoke('notes:save', note),
  exportVideo: (opts) => ipcRenderer.invoke('video:export', opts),
  copyText: (text) => ipcRenderer.invoke('clipboard:write', text),
  onEvent: (cb) => {
    const handler = (_e, ev) => cb(ev);
    ipcRenderer.on('collector:event', handler);
    return () => ipcRenderer.removeListener('collector:event', handler);
  },
  onWorkspaceChange: (cb) => {
    const handler = (_e, ws) => cb(ws);
    ipcRenderer.on('collector:workspace', handler);
    return () => ipcRenderer.removeListener('collector:workspace', handler);
  }
});
