const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  confirm: message => ipcRenderer.sendSync('confirm', message)
});
