const { app, BrowserWindow, ipcMain, shell, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const os = require('os');
const { exec } = require('child_process');

let mainWindow;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
  const initialWidth = Math.floor(screenWidth * 0.5);
  const initialHeight = Math.floor(screenHeight * 0.5);

  mainWindow = new BrowserWindow({
    width: initialWidth,
    height: initialHeight,
    minWidth: 320,
    minHeight: 420,
    frame: false,             // Frameless window
    transparent: true,         // Transparent background for glassmorphism
    alwaysOnTop: false,        // False so focusing another app sends this window behind naturally
    resizable: true,
    hasShadow: true,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Handle window blur - notify renderer process
  mainWindow.on('blur', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('app:blur');
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Handlers

// 1. Read directory contents using Node.js fs module
ipcMain.handle('fs:readDirectory', async (event, dirPath) => {
  try {
    const targetPath = dirPath || app.getPath('desktop');
    const items = await fs.readdir(targetPath, { withFileTypes: true });

    const fileList = await Promise.all(
      items.map(async (item) => {
        const fullPath = path.join(targetPath, item.name);
        let isDirectory = item.isDirectory();
        let size = 0;
        let mtime = null;

        try {
          const stats = await fs.stat(fullPath);
          isDirectory = stats.isDirectory();
          size = stats.size;
          mtime = stats.mtime;
        } catch (err) {
          // In case file is inaccessible or permission denied
        }

        const ext = isDirectory ? '' : path.extname(item.name).toLowerCase().replace('.', '');

        return {
          name: item.name,
          path: fullPath,
          isDirectory,
          ext,
          size,
          mtime: mtime ? mtime.toISOString() : null
        };
      })
    );

    // Sort folders first, then files alphabetically
    fileList.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true });
    });

    return {
      success: true,
      currentPath: targetPath,
      files: fileList
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      files: []
    };
  }
});

// 2. Open Native File Selection Dialog
ipcMain.handle('dialog:selectDirectory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select Directory to View'
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// 3. Open file or directory using Default System Application
ipcMain.handle('shell:openPath', async (event, filePath) => {
  try {
    const errMsg = await shell.openPath(filePath);
    if (errMsg) {
      return { success: false, error: errMsg };
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 4. Show item in system File Explorer
ipcMain.handle('shell:showInFolder', async (event, filePath) => {
  try {
    shell.showItemInFolder(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 5. Get initial directory and system shortcut paths
ipcMain.handle('app:getInitialPath', () => {
  return app.getPath('desktop') || os.homedir();
});

ipcMain.handle('app:getSystemPaths', () => {
  return {
    home: os.homedir(),
    desktop: app.getPath('desktop'),
    documents: app.getPath('documents'),
    downloads: app.getPath('downloads'),
    pictures: app.getPath('pictures')
  };
});

// 6. Rename Item
ipcMain.handle('fs:renameItem', async (event, oldPath, newName) => {
  try {
    const dir = path.dirname(oldPath);
    const newPath = path.join(dir, newName);
    await fs.rename(oldPath, newPath);
    return { success: true, newPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 7. Create New Directory
ipcMain.handle('fs:createFolder', async (event, parentDir, folderName) => {
  try {
    const newFolderPath = path.join(parentDir, folderName);
    await fs.mkdir(newFolderPath, { recursive: true });
    return { success: true, path: newFolderPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 8. Delete / Trash Item
ipcMain.handle('shell:trashItem', async (event, filePath) => {
  try {
    await shell.trashItem(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 9. Open With... Application Picker
ipcMain.handle('shell:openWith', async (event, filePath) => {
  try {
    if (process.platform === 'win32') {
      exec(`rundll32.exe shell32.dll,OpenAs_RunDLL "${filePath}"`);
      return { success: true };
    } else {
      return await shell.openPath(filePath);
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 10. Open Terminal at Location
ipcMain.handle('shell:openInTerminal', async (event, targetPath) => {
  try {
    const isWin = process.platform === 'win32';
    const isMac = process.platform === 'darwin';

    if (isWin) {
      exec(`start powershell -NoExit -Command "Set-Location '${targetPath}'"`);
    } else if (isMac) {
      exec(`open -a Terminal "${targetPath}"`);
    } else {
      exec(`x-terminal-emulator --working-directory="${targetPath}" || gnome-terminal --working-directory="${targetPath}"`);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 11. Open in Visual Studio Code
ipcMain.handle('shell:openInVSCode', async (event, targetPath) => {
  try {
    exec(`code "${targetPath}"`, (error) => {
      if (error) {
        console.error('Failed to launch VS Code:', error);
      }
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 11. Move or Copy Item (For Drag and Drop)
ipcMain.handle('fs:copyOrMove', async (event, sourcePath, destDir, action = 'move') => {
  try {
    const fileName = path.basename(sourcePath);
    const targetPath = path.join(destDir, fileName);

    if (sourcePath === targetPath) {
      return { success: true };
    }

    if (action === 'move') {
      await fs.rename(sourcePath, targetPath);
    } else {
      await fs.cp(sourcePath, targetPath, { recursive: true });
    }
    return { success: true, targetPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 12. Window control methods (Minimize, Maximize / Fullscreen, Close)
ipcMain.handle('window:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window:toggleMaximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
    return mainWindow.isMaximized();
  }
  return false;
});

ipcMain.handle('window:close', () => {
  if (mainWindow) mainWindow.close();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
