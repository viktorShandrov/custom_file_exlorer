import React, { useEffect, useRef } from 'react';
import {
  ExternalLink,
  Copy,
  Star,
  FolderOpen,
  FileText,
  Trash2,
  Edit2,
  Terminal,
  Sliders,
  Code2,
  FolderPlus,
  RotateCw
} from 'lucide-react';

export default function ContextMenu({
  targetItem,
  currentPath,
  position,
  onClose,
  onOpenItem,
  onShowInFolder,
  onToggleFavorite,
  isFavorite,
  onRename,
  onDelete,
  onOpenWith,
  onOpenTerminal,
  onOpenInVSCode,
  onCreateFolder,
  onRefresh
}) {
  const menuRef = useRef(null);

  // Close context menu on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!position) return null;

  const isBackground = !targetItem;
  const folderName = currentPath
    ? currentPath.split('\\').pop() || currentPath.split('/').pop() || currentPath
    : 'Directory';

  // Prevent menu from overflowing window bounds
  const menuWidth = 200;
  const menuHeight = isBackground ? 260 : 330;
  const adjustedX = Math.min(position.x, window.innerWidth - menuWidth - 10);
  const adjustedY = Math.min(position.y, window.innerHeight - menuHeight - 10);

  const handleCopyPath = () => {
    const pathToCopy = isBackground ? currentPath : targetItem.path;
    if (pathToCopy) {
      navigator.clipboard.writeText(pathToCopy);
    }
    onClose();
  };

  const handleCopyName = () => {
    if (targetItem) {
      navigator.clipboard.writeText(targetItem.name);
    }
    onClose();
  };

  return (
    <div
      ref={menuRef}
      style={{ top: `${adjustedY}px`, left: `${adjustedX}px` }}
      className="fixed z-50 w-52 bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-lg shadow-2xl py-1 text-xs text-slate-200 select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Header title snippet */}
      <div className="px-3 py-1 border-b border-white/10 font-semibold text-[11px] text-slate-400 truncate">
        {isBackground ? folderName : targetItem.name}
      </div>

      {isBackground ? (
        /* ------------ BACKGROUND CONTEXT MENU ------------ */
        <>
          {/* Open with Visual Studio Code */}
          <button
            onClick={() => {
              if (onOpenInVSCode && currentPath) {
                onOpenInVSCode(currentPath);
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-blue-600/30 hover:text-white transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Open with Visual Studio Code</span>
          </button>

          {/* Open in Terminal */}
          <button
            onClick={() => {
              if (onOpenTerminal && currentPath) {
                onOpenTerminal(currentPath);
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Open in Terminal</span>
          </button>

          {/* Show in File Explorer */}
          <button
            onClick={() => {
              if (onShowInFolder && currentPath) {
                onShowInFolder(currentPath);
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Show in Explorer</span>
          </button>

          <div className="my-1 border-t border-white/10" />

          {/* Create New Folder */}
          <button
            onClick={() => {
              if (onCreateFolder) {
                onCreateFolder();
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5 text-emerald-400" />
            <span>New Folder</span>
          </button>

          {/* Refresh */}
          <button
            onClick={() => {
              if (onRefresh) {
                onRefresh();
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5 text-blue-400" />
            <span>Refresh</span>
          </button>

          <div className="my-1 border-t border-white/10" />

          {/* Copy Folder Path */}
          <button
            onClick={handleCopyPath}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>Copy Folder Path</span>
          </button>
        </>
      ) : (
        /* ------------ ITEM CONTEXT MENU ------------ */
        <>
          {/* Open action */}
          <button
            onClick={() => {
              onOpenItem(targetItem);
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-blue-600/30 hover:text-white transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>{targetItem.isDirectory ? 'Open Folder' : 'Open File'}</span>
          </button>

          {/* Open with Visual Studio Code */}
          <button
            onClick={() => {
              if (onOpenInVSCode) {
                onOpenInVSCode(targetItem.path);
              }
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-blue-600/30 hover:text-white transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Open with Visual Studio Code</span>
          </button>

          {/* Open With... (Files only) */}
          {!targetItem.isDirectory && (
            <button
              onClick={() => {
                onOpenWith(targetItem.path);
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span>Open With...</span>
            </button>
          )}

          {/* Open in Terminal */}
          <button
            onClick={() => {
              onOpenTerminal(
                targetItem.isDirectory
                  ? targetItem.path
                  : targetItem.path.substring(0, targetItem.path.lastIndexOf('\\'))
              );
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Open in Terminal</span>
          </button>

          {/* Show in File Explorer */}
          <button
            onClick={() => {
              onShowInFolder(targetItem.path);
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Show in Explorer</span>
          </button>

          {/* Favorite Toggle for directories */}
          {targetItem.isDirectory && (
            <button
              onClick={() => {
                onToggleFavorite(targetItem);
                onClose();
              }}
              className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-amber-500/20 hover:text-amber-200 transition-colors"
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                }`}
              />
              <span>{isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
            </button>
          )}

          <div className="my-1 border-t border-white/10" />

          {/* Rename */}
          <button
            onClick={() => {
              onRename(targetItem);
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Rename</span>
          </button>

          {/* Copy Path */}
          <button
            onClick={handleCopyPath}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>Copy Path</span>
          </button>

          {/* Copy Name */}
          <button
            onClick={handleCopyName}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Copy Name</span>
          </button>

          <div className="my-1 border-t border-white/10" />

          {/* Delete / Move to Trash */}
          <button
            onClick={() => {
              onDelete(targetItem);
              onClose();
            }}
            className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-red-500/20 hover:text-red-300 text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Move to Trash</span>
          </button>
        </>
      )}
    </div>
  );
}
