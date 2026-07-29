import React from 'react';
import {
  FolderOpen,
  FolderPlus,
  Minus,
  Maximize2,
  Minimize2,
  X,
  RefreshCw,
  PanelLeft,
  Star
} from 'lucide-react';

export default function Header({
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
    <header className="drag-region flex items-center justify-between px-3 py-2.5 bg-slate-900/90 backdrop-blur-md border-b border-white/10 rounded-t-xl select-none">
      {/* Left: Sidebar Toggle & App Title */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onToggleSidebar}
          title={isSidebarOpen ? "Hide Favorites Sidebar" : "Show Favorites Sidebar"}
          className={`no-drag p-1 rounded-md transition-colors ${
            isSidebarOpen
              ? 'text-blue-400 bg-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <PanelLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center space-x-1.5">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Viewer
          </span>
        </div>
      </div>

      {/* Right Control Actions */}
      <div className="no-drag flex items-center space-x-1">
        <button
          onClick={onCreateFolder}
          title="Create New Subfolder"
          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-white/10 transition-colors"
        >
          <FolderPlus className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleCurrentFavorite}
          title={isCurrentFavorite ? "Remove Current Folder from Favorites" : "Pin Current Folder to Favorites"}
          className={`p-1.5 rounded-lg transition-colors ${
            isCurrentFavorite
              ? 'text-amber-400 hover:bg-amber-500/20'
              : 'text-slate-400 hover:text-amber-300 hover:bg-white/10'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-amber-400' : ''}`} />
        </button>

        <button
          onClick={onSelectFolder}
          title="Choose Directory"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <FolderOpen className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onRefresh}
          title="Refresh Directory"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
        </button>

        <div className="w-px h-3.5 bg-white/10 mx-1" />

        {/* Minimize */}
        <button
          onClick={onMinimize}
          title="Minimize Window"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen / Maximize */}
        <button
          onClick={onToggleMaximize}
          title={isMaximized ? "Restore Down" : "Fullscreen / Maximize"}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          {isMaximized ? (
            <Minimize2 className="w-3.5 h-3.5 text-blue-400" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Close */}
        <button
          onClick={onClose}
          title="Close App"
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
