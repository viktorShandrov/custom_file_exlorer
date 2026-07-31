import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Breadcrumbs from './components/Breadcrumbs';
import SearchBar from './components/SearchBar';
import ViewControls from './components/ViewControls';
import FileList from './components/FileList';
import ContextMenu from './components/ContextMenu';
import FavoritesSidebar from './components/FavoritesSidebar';
import { AlertCircle, FolderSync, Info, FolderPlus, Edit3, Trash2, Copy, X, Table, LayoutGrid } from 'lucide-react';

export default function App() {
  const [currentPath, setCurrentPath] = useState('');
  const [initialHomePath, setInitialHomePath] = useState('');
  const [systemFavorites, setSystemFavorites] = useState({});
  const [customFavorites, setCustomFavorites] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [files, setFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [notification, setNotification] = useState(null);

  // View Mode & Item Size State
  const [viewMode, setViewMode] = useState('details'); // Default to 'details' like Windows 11 Explorer
  const [itemSize, setItemSize] = useState(1); // 1 (Small) | 2 (Medium) | 3 (Large)

  // Multi-selection state
  const [selectedPaths, setSelectedPaths] = useState(new Set());

  // Modals state
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null); // single or array

  // Drag over window state
  const [isWindowDragOver, setIsWindowDragOver] = useState(false);

  // Context menu state
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    item: null,
    position: { x: 0, y: 0 }
  });

  const isElectronAvailable = typeof window !== 'undefined' && Boolean(window.electronAPI);

  // Toast notifications
  const showToast = (msg, isErr = false) => {
    setNotification({ text: msg, isErr });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Load directory items
  const loadDirectory = async (targetPath) => {
    if (!isElectronAvailable) return;
    setLoading(true);
    setError(null);
    setSelectedPaths(new Set());
    setContextMenu({ visible: false, item: null, position: { x: 0, y: 0 } });

    const res = await window.electronAPI.readDirectory(targetPath);
    setLoading(false);

    if (res.success) {
      setCurrentPath(res.currentPath);
      setFiles(res.files);
      localStorage.setItem('lastFolderViewerPath', res.currentPath);
    } else {
      setError(res.error || 'Failed to read directory');
    }
  };

  // Initial startup & Window blur listener
  useEffect(() => {
    const init = async () => {
      if (!isElectronAvailable) {
        setLoading(false);
        return;
      }

      const home = await window.electronAPI.getInitialPath();
      setInitialHomePath(home);

      const sysPaths = await window.electronAPI.getSystemPaths();
      setSystemFavorites(sysPaths || {});

      try {
        const savedFavs = localStorage.getItem('pinnedFolderFavorites');
        if (savedFavs) {
          setCustomFavorites(JSON.parse(savedFavs));
        }
      } catch (e) {
        setCustomFavorites([]);
      }

      const savedPath = localStorage.getItem('lastFolderViewerPath');
      const startPath = savedPath || home;

      loadDirectory(startPath);
    };

    init();

    // Close popups on window blur (when user clicks another app)
    if (isElectronAvailable && window.electronAPI.onBlur) {
      const unsub = window.electronAPI.onBlur(() => {
        setContextMenu({ visible: false, item: null, position: { x: 0, y: 0 } });
      });
      return unsub;
    }
  }, []);

  // Filtered files
  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return files;
    const q = searchQuery.toLowerCase();
    return files.filter((f) => f.name.toLowerCase().includes(q));
  }, [files, searchQuery]);

  // Favorites logic
  const isCurrentFavorite = useMemo(() => {
    return customFavorites.some((fav) => fav.path === currentPath);
  }, [customFavorites, currentPath]);

  const handleToggleCurrentFavorite = () => {
    if (!currentPath) return;
    if (isCurrentFavorite) {
      handleRemoveFavorite(currentPath);
    } else {
      const folderName = currentPath.split('\\').pop() || currentPath.split('/').pop() || currentPath;
      handleAddFavorite({ path: currentPath, name: folderName });
    }
  };

  const handleAddFavorite = (folderObj) => {
    if (customFavorites.some((fav) => fav.path === folderObj.path)) return;
    const updated = [...customFavorites, { path: folderObj.path, name: folderObj.name }];
    setCustomFavorites(updated);
    localStorage.setItem('pinnedFolderFavorites', JSON.stringify(updated));
    showToast(`Added "${folderObj.name}" to Favorites`);
  };

  const handleRemoveFavorite = (folderPath) => {
    const updated = customFavorites.filter((fav) => fav.path !== folderPath);
    setCustomFavorites(updated);
    localStorage.setItem('pinnedFolderFavorites', JSON.stringify(updated));
    showToast(`Removed from Favorites`);
  };

  // Directory Creation
  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim() || !currentPath) return;
    const res = await window.electronAPI.createFolder(currentPath, newFolderName.trim());
    setIsCreateFolderOpen(false);
    setNewFolderName('');

    if (res.success) {
      showToast(`Created folder "${newFolderName.trim()}"`);
      loadDirectory(currentPath);
    } else {
      showToast(`Failed to create folder: ${res.error}`, true);
    }
  };

  // Rename Handling
  const handleRename = async (e) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const res = await window.electronAPI.renameItem(renameTarget.path, renameValue.trim());
    setRenameTarget(null);
    setRenameValue('');

    if (res.success) {
      showToast(`Renamed to "${renameValue.trim()}"`);
      loadDirectory(currentPath);
    } else {
      showToast(`Failed to rename: ${res.error}`, true);
    }
  };

  // Delete Handling (Single or Bulk)
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    const targets = Array.isArray(deleteTarget) ? deleteTarget : [deleteTarget];
    let count = 0;

    for (const item of targets) {
      const res = await window.electronAPI.trashItem(item.path);
      if (res.success) count++;
    }

    setDeleteTarget(null);
    setSelectedPaths(new Set());

    if (count > 0) {
      showToast(`Moved ${count} item(s) to Trash`);
      loadDirectory(currentPath);
    } else {
      showToast(`Failed to delete item(s)`, true);
    }
  };

  // Bulk copy paths
  const handleBulkCopyPaths = () => {
    if (selectedPaths.size === 0) return;
    const pathsText = Array.from(selectedPaths).join('\n');
    navigator.clipboard.writeText(pathsText);
    showToast(`Copied ${selectedPaths.size} path(s) to clipboard`);
  };

  // Open With
  const handleOpenWith = async (filePath) => {
    await window.electronAPI.openWith(filePath);
  };

  // Open Terminal
  const handleOpenTerminal = async (targetDir) => {
    await window.electronAPI.openInTerminal(targetDir || currentPath);
  };

  // Open in Visual Studio Code
  const handleOpenInVSCode = async (targetPath) => {
    if (!isElectronAvailable) return;
    const target = targetPath || currentPath;
    const res = await window.electronAPI.openInVSCode(target);
    if (res && res.success) {
      showToast(`Opened in Visual Studio Code`);
    } else if (res && res.error) {
      showToast(`Failed to open in VS Code: ${res.error}`, true);
    }
  };

  const handleBackgroundContextMenu = (e) => {
    setContextMenu({
      visible: true,
      item: null,
      position: { x: e.clientX, y: e.clientY }
    });
  };

  // Drag and Drop move/copy handler (Single or Multi-select)
  const handleDropOnFolder = async (source, targetDir) => {
    if (!source || !targetDir) return;

    const sources = Array.isArray(source) ? source : [source];
    let successCount = 0;

    for (const srcPath of sources) {
      if (srcPath) {
        const res = await window.electronAPI.copyOrMove(srcPath, targetDir, 'move');
        if (res.success) successCount++;
      }
    }

    if (successCount > 0) {
      showToast(`Moved ${successCount} item(s)`);
      loadDirectory(currentPath);
    }
  };

  // Global window drop for external OS files into current active directory
  const handleWindowDrop = async (e) => {
    e.preventDefault();
    setIsWindowDragOver(false);

    if (!currentPath) return;
    const nativeFiles = Array.from(e.dataTransfer.files).map((f) => f.path);
    if (nativeFiles.length > 0) {
      handleDropOnFolder(nativeFiles, currentPath);
    }
  };

  // Common navigation actions
  const handleSelectFolder = async () => {
    if (!isElectronAvailable) return;
    const selected = await window.electronAPI.selectDirectory();
    if (selected) {
      loadDirectory(selected);
    }
  };

  const handleRefresh = () => {
    if (currentPath) {
      loadDirectory(currentPath);
    }
  };

  const handleNavigateUp = () => {
    if (!currentPath) return;
    const isWindows = currentPath.includes('\\');
    const separator = isWindows ? '\\' : '/';
    const parts = currentPath.split(separator).filter(Boolean);

    if (parts.length > 1) {
      parts.pop();
      let parentPath = parts.join(separator);
      if (isWindows && parts.length === 1 && parts[0].endsWith(':')) {
        parentPath += '\\';
      } else if (!isWindows) {
        parentPath = '/' + parentPath;
      }
      loadDirectory(parentPath);
    }
  };

  const handleItemClick = async (item) => {
    if (item.isDirectory) {
      setSearchQuery('');
      loadDirectory(item.path);
    } else {
      if (!isElectronAvailable) return;
      const res = await window.electronAPI.openPath(item.path);
      if (res.success) {
        showToast(`Opened ${item.name}`);
      } else {
        showToast(`Could not open file: ${res.error}`, true);
      }
    }
  };

  const handleShowInFolder = async (filePath) => {
    if (!isElectronAvailable) return;
    await window.electronAPI.showInFolder(filePath);
  };

  const handleToggleMaximize = async () => {
    if (!isElectronAvailable) return;
    const state = await window.electronAPI.toggleMaximizeWindow();
    setIsMaximized(state);
  };

  const handleItemContextMenu = (e, item) => {
    setContextMenu({
      visible: true,
      item,
      position: { x: e.clientX, y: e.clientY }
    });
  };

  if (!isElectronAvailable) {
    return (
      <div className="h-screen w-screen bg-slate-950 text-slate-200 p-6 flex flex-col items-center justify-center text-center">
        <Info className="w-10 h-10 text-blue-400 mb-3" />
        <h1 className="text-lg font-semibold text-white mb-1">Electron Environment Required</h1>
        <p className="text-xs text-slate-400 max-w-xs mb-4">
          This frameless folder viewer app requires Node.js filesystem IPC APIs provided by Electron.
        </p>
        <div className="bg-slate-900 border border-white/10 rounded-lg p-3 text-left text-xs font-mono text-slate-300">
          npm run dev
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsWindowDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.clientX === 0 || e.clientY === 0) {
          setIsWindowDragOver(false);
        }
      }}
      onDrop={handleWindowDrop}
      className={`h-screen w-screen flex flex-col overflow-hidden bg-transparent select-none ${
        isMaximized ? 'p-0' : 'p-1'
      }`}
    >
      {/* Main Glass Window Container */}
      <div
        className={`flex-1 flex flex-col bg-slate-950/85 backdrop-blur-xl border border-white/15 overflow-hidden relative ${
          isMaximized ? 'rounded-none' : 'rounded-xl shadow-2xl'
        }`}
      >
        {/* Header */}
        {/* Windows 11 Header & Command Ribbon */}
        <Header
          currentPathName={currentPath ? currentPath.split('\\').pop() || currentPath.split('/').pop() : ''}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
          onCreateFolder={() => setIsCreateFolderOpen(true)}
          onDeleteSelected={() => {
            const targetFiles = files.filter((f) => selectedPaths.has(f.path));
            if (targetFiles.length > 0) setDeleteTarget(targetFiles);
          }}
          onRenameSelected={() => {
            if (selectedPaths.size === 1) {
              const target = files.find((f) => selectedPaths.has(f.path));
              if (target) {
                setRenameTarget(target);
                setRenameValue(target.name);
              }
            }
          }}
          selectedCount={selectedPaths.size}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          isMaximized={isMaximized}
          onToggleMaximize={handleToggleMaximize}
          onMinimize={() => window.electronAPI?.minimizeWindow?.()}
          onClose={() => window.electronAPI?.closeWindow?.()}
        />

        {/* Windows 11 Navigation, Address & Search Bar Row */}
        <Breadcrumbs
          currentPath={currentPath}
          onNavigate={(p) => loadDirectory(p)}
          onNavigateUp={handleNavigateUp}
          onRefresh={handleRefresh}
          isRefreshing={loading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Main Body (Favorites Sidebar + File List) */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Favorites Sidebar Panel */}
          <FavoritesSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            systemFavorites={systemFavorites}
            customFavorites={customFavorites}
            currentPath={currentPath}
            onSelectPath={(p) => loadDirectory(p)}
            onAddCurrentToFavorites={() =>
              handleAddFavorite({
                path: currentPath,
                name: currentPath.split('\\').pop() || currentPath.split('/').pop() || currentPath
              })
            }
            onRemoveFavorite={handleRemoveFavorite}
            onDropOnFolder={handleDropOnFolder}
          />

          {/* Main Directory Items List */}
          <main className="flex-1 overflow-y-auto relative">
            {loading && (
              <div className="flex items-center justify-center h-48 text-slate-400 text-xs">
                <FolderSync className="w-5 h-5 animate-spin mr-2 text-blue-400" />
                Loading directory...
              </div>
            )}

            {error && !loading && (
              <div className="p-4 m-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-300 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-200 mb-0.5">Permission or Path Error</p>
                  <p className="text-[11px] opacity-80">{error}</p>
                </div>
              </div>
            )}

            {!loading && !error && (
              <FileList
                files={filteredFiles}
                selectedPaths={selectedPaths}
                onSelectPaths={setSelectedPaths}
                onItemClick={handleItemClick}
                onShowInFolder={handleShowInFolder}
                onItemContextMenu={handleItemContextMenu}
                onBackgroundContextMenu={handleBackgroundContextMenu}
                onDropOnFolder={handleDropOnFolder}
                viewMode={viewMode}
                itemSize={itemSize}
              />
            )}
          </main>
        </div>

        {/* Multi-selection Bulk Floating Bar */}
        {selectedPaths.size > 0 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-xl border border-blue-500/40 shadow-2xl px-3 py-1.5 rounded-full flex items-center space-x-3 text-xs text-slate-200 animate-in slide-in-from-bottom-2 duration-150">
            <span className="font-semibold text-blue-400 text-[11px]">
              {selectedPaths.size} selected
            </span>
            <button
              onClick={handleBulkCopyPaths}
              className="flex items-center space-x-1 hover:text-white transition-colors"
              title="Copy selected paths"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy</span>
            </button>
            <button
              onClick={() => {
                const targetFiles = files.filter((f) => selectedPaths.has(f.path));
                setDeleteTarget(targetFiles);
              }}
              className="flex items-center space-x-1 text-red-400 hover:text-red-300 transition-colors"
              title="Move selected to Trash"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
            <button
              onClick={() => setSelectedPaths(new Set())}
              className="p-0.5 text-slate-400 hover:text-white rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Drag Over Overlay */}
        {isWindowDragOver && (
          <div className="absolute inset-0 bg-blue-600/30 backdrop-blur-sm border-2 border-dashed border-blue-400 rounded-xl flex items-center justify-center z-40 text-white font-medium text-xs pointer-events-none">
            Drop files to copy/move into current folder
          </div>
        )}

        {/* Modal: Create Folder */}
        {isCreateFolderOpen && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <form
              onSubmit={handleCreateFolder}
              className="bg-slate-900 border border-white/15 rounded-xl p-4 w-full max-w-xs shadow-2xl text-xs space-y-3"
            >
              <div className="flex items-center space-x-2 font-semibold text-slate-200">
                <FolderPlus className="w-4 h-4 text-emerald-400" />
                <span>Create New Folder</span>
              </div>
              <input
                type="text"
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name..."
                className="w-full px-3 py-1.5 bg-slate-950 border border-white/15 rounded-md text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <div className="flex items-center justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateFolderOpen(false);
                    setNewFolderName('');
                  }}
                  className="px-3 py-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newFolderName.trim()}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium rounded-md"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Rename Item */}
        {renameTarget && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <form
              onSubmit={handleRename}
              className="bg-slate-900 border border-white/15 rounded-xl p-4 w-full max-w-xs shadow-2xl text-xs space-y-3"
            >
              <div className="flex items-center space-x-2 font-semibold text-slate-200">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Rename Item</span>
              </div>
              <input
                type="text"
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                placeholder="New name..."
                className="w-full px-3 py-1.5 bg-slate-950 border border-white/15 rounded-md text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <div className="flex items-center justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRenameTarget(null);
                    setRenameValue('');
                  }}
                  className="px-3 py-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!renameValue.trim()}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-medium rounded-md"
                >
                  Rename
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Delete Confirmation */}
        {deleteTarget && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <div className="bg-slate-900 border border-white/15 rounded-xl p-4 w-full max-w-xs shadow-2xl text-xs space-y-3">
              <div className="flex items-center space-x-2 font-semibold text-red-400">
                <Trash2 className="w-4 h-4" />
                <span>Move to Trash?</span>
              </div>
              <p className="text-slate-300">
                Are you sure you want to move{' '}
                <span className="font-semibold text-white">
                  {Array.isArray(deleteTarget)
                    ? `${deleteTarget.length} items`
                    : deleteTarget.name}
                </span>{' '}
                to the Recycle Bin?
              </p>
              <div className="flex items-center justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-3 py-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-medium rounded-md"
                >
                  Move to Trash
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right Click Context Menu */}
        {contextMenu.visible && (
          <ContextMenu
            targetItem={contextMenu.item}
            currentPath={currentPath}
            position={contextMenu.position}
            onClose={() => setContextMenu({ visible: false, item: null, position: { x: 0, y: 0 } })}
            onOpenItem={handleItemClick}
            onShowInFolder={handleShowInFolder}
            onToggleFavorite={(folderItem) => {
              const isFav = customFavorites.some((fav) => fav.path === folderItem.path);
              if (isFav) {
                handleRemoveFavorite(folderItem.path);
              } else {
                handleAddFavorite(folderItem);
              }
            }}
            isFavorite={
              contextMenu.item && customFavorites.some((fav) => fav.path === contextMenu.item.path)
            }
            onRename={(item) => {
              setRenameTarget(item);
              setRenameValue(item.name);
            }}
            onDelete={(item) => setDeleteTarget(item)}
            onOpenWith={handleOpenWith}
            onOpenTerminal={handleOpenTerminal}
            onOpenInVSCode={handleOpenInVSCode}
            onCreateFolder={() => setIsCreateFolderOpen(true)}
            onRefresh={handleRefresh}
          />
        )}

        {/* Toast Notification Popup */}
        {notification && (
          <div
            className={`absolute bottom-8 left-3 right-3 py-1.5 px-3 rounded-lg text-xs font-medium backdrop-blur-md shadow-lg border transition-all animate-bounce z-40 ${
              notification.isErr
                ? 'bg-red-950/90 text-red-200 border-red-500/30'
                : 'bg-blue-950/90 text-blue-200 border-blue-500/30'
            }`}
          >
            {notification.text}
          </div>
        )}

        {/* Footer Windows 11 Status Bar */}
        <footer className="px-3 py-1 bg-[#191919] border-t border-[#2d2d2d] flex items-center justify-between text-[11px] text-slate-400 z-10 select-none">
          <div className="flex items-center space-x-2">
            <span>{filteredFiles.length} item{filteredFiles.length === 1 ? '' : 's'}</span>
            {selectedPaths.size > 0 && (
              <>
                <span className="text-slate-600">|</span>
                <span>{selectedPaths.size} item{selectedPaths.size === 1 ? '' : 's'} selected</span>
              </>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setViewMode('details')}
              title="Details view"
              className={`p-1 rounded ${viewMode === 'details' ? 'bg-[#2c2c2c] text-white' : 'hover:bg-white/10 text-slate-400'}`}
            >
              <Table className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              title="Large icons view"
              className={`p-1 rounded ${viewMode === 'grid' ? 'bg-[#2c2c2c] text-white' : 'hover:bg-white/10 text-slate-400'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
