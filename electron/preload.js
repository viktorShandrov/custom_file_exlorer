const { contextBridge, ipcRenderer } = require('electron');

// Expose safe, scoped API to the React Renderer via window.electronAPI
contextBridge.exposeInMainWorld('electronAPI', {
  // File System Operations
  readDirectory: (dirPath) => ipcRenderer.invoke('fs:readDirectory', dirPath),
  selectDirectory: () => ipcRenderer.invoke('dialog:selectDirectory'),
  getInitialPath: () => ipcRenderer.invoke('app:getInitialPath'),
  getSystemPaths: () => ipcRenderer.invoke('app:getSystemPaths'),
  renameItem: (oldPath, newName) => ipcRenderer.invoke('fs:renameItem', oldPath, newName),
  createFolder: (parentDir, folderName) => ipcRenderer.invoke('fs:createFolder', parentDir, folderName),
  copyOrMove: (sourcePath, destDir, action) => ipcRenderer.invoke('fs:copyOrMove', sourcePath, destDir, action),

  // Shell & System Launchers
  openPath: (filePath) => ipcRenderer.invoke('shell:openPath', filePath),
  showInFolder: (filePath) => ipcRenderer.invoke('shell:showInFolder', filePath),
  trashItem: (filePath) => ipcRenderer.invoke('shell:trashItem', filePath),
  openWith: (filePath) => ipcRenderer.invoke('shell:openWith', filePath),
  openInTerminal: (targetPath) => ipcRenderer.invoke('shell:openInTerminal', targetPath),
  openInVSCode: (targetPath) => ipcRenderer.invoke('shell:openInVSCode', targetPath),

  // Window Controls & Listeners
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggleMaximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  onBlur: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('app:blur', subscription);
    return () => ipcRenderer.removeListener('app:blur', subscription);
  }
});
