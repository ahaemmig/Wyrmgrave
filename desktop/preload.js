/* the few things the game page may ask the desktop app to do */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  host: () => ipcRenderer.invoke('host'),
  stop: () => ipcRenderer.invoke('stop'),
  use: url => ipcRenderer.invoke('use', url),
  check: text => ipcRenderer.invoke('check', text),
  update: () => ipcRenderer.invoke('update'),
  download: () => ipcRenderer.invoke('download'),
  quit: () => ipcRenderer.invoke('quit'),
  onGames: f => ipcRenderer.on('games', (_, list) => f(list)),
});
