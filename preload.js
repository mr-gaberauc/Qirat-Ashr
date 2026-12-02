const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  reciters: (force) => ipcRenderer.invoke('reciters', force),
  text: (key) => ipcRenderer.invoke('text', key),
  probe: (url) => ipcRenderer.invoke('probe', url),
  timing: (id, url) => ipcRenderer.invoke('timing', id, url),
  qiraatDump: (lens) => ipcRenderer.invoke('qiraat-dump', lens),
  ayahQiraat: (s, a) => ipcRenderer.invoke('ayah-qiraat', s, a),
  mushaf: (name) => ipcRenderer.invoke('mushaf', name),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
});
