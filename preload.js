const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('native', {
  saveVideo: (buf, name, fmt, fps) => ipcRenderer.invoke('save-video', buf, name, fmt, fps)
});
