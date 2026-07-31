import React, { useState } from 'react';
import {
  Pin,
  Monitor,
  Download,
  FileText,
  Image,
  Music,
  Video,
  User,
  HardDrive,
  Folder
} from 'lucide-react';

function getSystemFolderIcon(key) {
  switch (key) {
    case 'desktop':
      return <Monitor className="w-4 h-4 text-[#0078d4]" />;
    case 'downloads':
      return <Download className="w-4 h-4 text-[#0078d4]" />;
    case 'documents':
      return <FileText className="w-4 h-4 text-[#0078d4]" />;
    case 'pictures':
      return <Image className="w-4 h-4 text-[#0078d4]" />;
    case 'music':
      return <Music className="w-4 h-4 text-[#0078d4]" />;
    case 'videos':
      return <Video className="w-4 h-4 text-[#0078d4]" />;
    case 'home':
      return <User className="w-4 h-4 text-[#0078d4]" />;
    default:
      return <Folder className="w-4 h-4 text-[#e5c07b] fill-[#e5c07b]/30" />;
  }
}

export default function FavoritesSidebar({
  isOpen,
  systemFavorites = {},
  customFavorites = [],
  currentPath,
  onSelectPath,
  onRemoveFavorite,
  onDropOnFolder
}) {
  const [dragOverPath, setDragOverPath] = useState(null);

  if (!isOpen) return null;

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

  const homePath = systemFavorites.home || systemFavorites.desktop || 'C:\\';

  return (
    <aside className="w-56 bg-[#181818] border-r border-[#2d2d2d] flex flex-col select-none text-xs text-slate-300 font-sans">
      <div className="flex-1 overflow-y-auto py-2 px-1.5 space-y-1">
        {/* User Personal Profile item */}
        <div
          onClick={() => onSelectPath(homePath)}
          className="flex items-center space-x-2 px-2 py-1.5 rounded-md text-slate-200 hover:bg-white/10 cursor-pointer"
        >
          <User className="w-4 h-4 text-[#0078d4] flex-shrink-0" />
          <span className="truncate font-medium">Viktor - Personal</span>
        </div>

        <div className="h-px bg-[#2a2a2a] my-1" />

        {/* Pinned Quick Access Items */}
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
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-colors text-left truncate ${
                isOver
                  ? 'bg-blue-600/50 text-white font-medium border border-blue-400'
                  : isActive
                  ? 'bg-[#2c2c2c] text-white font-semibold border-l-2 border-[#0078d4]'
                  : 'hover:bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                {getSystemFolderIcon(key)}
                <span className="truncate">{label}</span>
              </div>
              <Pin className="w-3 h-3 text-slate-500 rotate-45 flex-shrink-0 opacity-70" />
            </button>
          );
        })}

        {/* Custom Pinned Folders */}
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
                  ? 'bg-blue-600/50 text-white font-medium border border-blue-400'
                  : isActive
                  ? 'bg-[#2c2c2c] text-white font-semibold border-l-2 border-[#0078d4]'
                  : 'hover:bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <button
                onClick={() => onSelectPath(fav.path)}
                className="flex items-center space-x-2.5 min-w-0 flex-1 text-left"
              >
                <Folder className="w-4 h-4 text-[#e5c07b] fill-[#e5c07b]/30 flex-shrink-0" />
                <span className="truncate">{fav.name}</span>
              </button>
              <Pin className="w-3 h-3 text-slate-500 rotate-45 flex-shrink-0 opacity-70" />
            </div>
          );
        })}

        <div className="h-px bg-[#2a2a2a] my-2" />

        {/* Clickable "This PC" Item */}
        <button
          onClick={() => onSelectPath(homePath)}
          className={`w-full flex items-center space-x-2.5 px-2 py-1.5 rounded-md transition-colors text-left ${
            currentPath === homePath
              ? 'bg-[#2c2c2c] text-white font-semibold border-l-2 border-[#0078d4]'
              : 'hover:bg-white/10 text-slate-200'
          }`}
        >
          <HardDrive className="w-4 h-4 text-[#0078d4] flex-shrink-0" />
          <span className="font-medium">This PC</span>
        </button>
      </div>
    </aside>
  );
}
