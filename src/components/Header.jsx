import React from 'react';
import {
  FolderOpen,
  FolderPlus,
  Minus,
  Square,
  X,
  RefreshCw,
  Sidebar,
  Star
} from 'lucide-react';

export default function Header({
  currentPathName = 'custom_file_exlorer',
  onToggleSidebar,
  isSidebarOpen,
  onSelectFolder,
  onCreateFolder,
  onRefresh,
  isMaximized,
  onToggleMaximize,
  onMinimize,
  onClose,
  isRefreshing,
  isCurrentFavorite,
  onToggleCurrentFavorite
}) {
  return (
    <header className="drag-region flex items-center justify-between px-3 py-2 bg-[#191919] text-[#e0e0e0] border-b border-[#2d2d2d] select-none">
      {/* Left: Sidebar Toggle & App Title */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onToggleSidebar}
          title={isSidebarOpen ? "Hide Navigation Pane" : "Show Navigation Pane"}
          className={`no-drag p-1.5 rounded-md transition-colors ${
            isSidebarOpen
              ? 'text-blue-400 bg-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Sidebar className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2 font-medium text-xs text-white">
          <span className="truncate max-w-[240px] font-semibold">{currentPathName || 'File Explorer'}</span>
        </div>
      </div>

      {/* Right Control Actions */}
      <div className="no-drag flex items-center space-x-1">
        <button
          onClick={onCreateFolder}
          title="Create New Subfolder"
          className="p-1.5 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-white/10 transition-colors"
        >
          <FolderPlus className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleCurrentFavorite}
          title={isCurrentFavorite ? "Remove Current Folder from Favorites" : "Pin Current Folder to Favorites"}
          className={`p-1.5 rounded-md transition-colors ${
            isCurrentFavorite
              ? 'text-amber-400 hover:bg-amber-500/20'
              : 'text-slate-400 hover:text-amber-300 hover:bg-white/10'
          }`}
        >
          <Star className={`w-4 h-4 ${isCurrentFavorite ? 'fill-amber-400' : ''}`} />
        </button>

        <button
          onClick={onSelectFolder}
          title="Choose Directory"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <FolderOpen className="w-4 h-4" />
        </button>

        <button
          onClick={onRefresh}
          title="Refresh Directory"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
        </button>

        <div className="w-px h-4 bg-[#333333] mx-1" />

        {/* Minimize */}
        <button
          onClick={onMinimize}
          title="Minimize Window"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>

        {/* Fullscreen / Maximize */}
        <button
          onClick={onToggleMaximize}
          title={isMaximized ? "Restore Down" : "Maximize"}
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Square className="w-3.5 h-3.5" />
        </button>

        {/* Close */}
        <button
          onClick={onClose}
          title="Close App"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#c42b1c] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
