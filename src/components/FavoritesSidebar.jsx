import React, { useState } from 'react';
import {
  Folder,
  Monitor,
  Download,
  FileText,
  Image,
  Home,
  Star,
  Plus,
  Trash2,
  X
} from 'lucide-react';

function getSystemIcon(key) {
  switch (key) {
    case 'desktop':
      return <Monitor className="w-3.5 h-3.5 text-blue-400" />;
    case 'downloads':
      return <Download className="w-3.5 h-3.5 text-emerald-400" />;
    case 'documents':
      return <FileText className="w-3.5 h-3.5 text-purple-400" />;
    case 'pictures':
      return <Image className="w-3.5 h-3.5 text-pink-400" />;
    case 'home':
      return <Home className="w-3.5 h-3.5 text-amber-400" />;
    default:
      return <Folder className="w-3.5 h-3.5 text-slate-400" />;
  }
}

export default function FavoritesSidebar({
  isOpen,
  onClose,
  systemFavorites,
  customFavorites,
  currentPath,
  onSelectPath,
  onAddCurrentToFavorites,
  onRemoveFavorite,
  onDropOnFolder
}) {
  const [dragOverPath, setDragOverPath] = useState(null);

  if (!isOpen) return null;

  const isCurrentPinned = customFavorites.some((fav) => fav.path === currentPath);

  const handleDragOver = (e, path) => {
    e.preventDefault();
    setDragOverPath(path);
  };

  const handleDrop = (e, targetPath) => {
    e.preventDefault();
    setDragOverPath(null);
    const sourcePath = e.dataTransfer.getData('text/plain');
    const nativeFiles = Array.from(e.dataTransfer.files).map((f) => f.path);
    onDropOnFolder(sourcePath || nativeFiles, targetPath);
  };

  return (
    <aside className="w-48 bg-slate-900/95 border-r border-white/10 flex flex-col z-30 select-none backdrop-blur-xl animate-in slide-in-from-left duration-200">
      {/* Sidebar Header */}
      <div className="p-2.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-200">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>Favorites</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Favorites Content List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3 text-xs">
        {/* System Shortcuts */}
        <div>
          <div className="px-2 mb-1 text-[10px] uppercase font-semibold text-slate-500 tracking-wider">
            System
          </div>
          <div className="space-y-0.5">
            {Object.entries(systemFavorites).map(([key, path]) => {
              if (!path) return null;
              const isActive = currentPath === path;
              const isOver = dragOverPath === path;
              const label = key.charAt(0).toUpperCase() + key.slice(1);

              return (
                <button
                  key={key}
                  onClick={() => onSelectPath(path)}
                  onDragOver={(e) => handleDragOver(e, path)}
                  onDragLeave={() => setDragOverPath(null)}
                  onDrop={(e) => handleDrop(e, path)}
                  className={`w-full flex items-center space-x-2 px-2 py-1.5 rounded-md transition-colors text-left truncate ${
                    isOver
                      ? 'bg-blue-600/50 border border-blue-400 text-white font-medium'
                      : isActive
                      ? 'bg-blue-600/30 text-blue-200 font-medium'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {getSystemIcon(key)}
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Pinned Folders */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">
              Pinned Folders
            </span>
            {!isCurrentPinned && (
              <button
                onClick={onAddCurrentToFavorites}
                title="Pin Current Folder"
                className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center space-x-0.5"
              >
                <Plus className="w-3 h-3" />
                <span>Pin</span>
              </button>
            )}
          </div>

          {customFavorites.length === 0 ? (
            <div className="px-2 py-2 text-[11px] text-slate-500 italic text-center">
              No pinned folders yet
            </div>
          ) : (
            <div className="space-y-0.5">
              {customFavorites.map((fav) => {
                const isActive = currentPath === fav.path;
                const isOver = dragOverPath === fav.path;

                return (
                  <div
                    key={fav.path}
                    onDragOver={(e) => handleDragOver(e, fav.path)}
                    onDragLeave={() => setDragOverPath(null)}
                    onDrop={(e) => handleDrop(e, fav.path)}
                    className={`group flex items-center justify-between px-2 py-1.5 rounded-md transition-colors ${
                      isOver
                        ? 'bg-blue-600/50 border border-blue-400 text-white font-medium'
                        : isActive
                        ? 'bg-blue-600/30 text-blue-200 font-medium'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <button
                      onClick={() => onSelectPath(fav.path)}
                      className="flex items-center space-x-2 min-w-0 flex-1 text-left"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="truncate" title={fav.path}>
                        {fav.name}
                      </span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(fav.path);
                      }}
                      title="Remove from favorites"
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-red-400 rounded transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
