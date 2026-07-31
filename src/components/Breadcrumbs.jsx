import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCw,
  Folder,
  ChevronRight,
  ChevronDown,
  Search,
  X
} from 'lucide-react';

export default function Breadcrumbs({
  currentPath,
  onNavigate,
  onNavigateUp,
  onRefresh,
  isRefreshing,
  searchQuery,
  onSearchChange
}) {
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [editablePath, setEditablePath] = useState(currentPath || '');

  useEffect(() => {
    setEditablePath(currentPath || '');
  }, [currentPath]);

  const handlePathSubmit = (e) => {
    e.preventDefault();
    setIsEditingPath(false);
    if (editablePath.trim() && editablePath !== currentPath) {
      onNavigate(editablePath.trim());
    }
  };

  if (!currentPath) return null;

  const isWindows = currentPath.includes('\\');
  const separator = isWindows ? '\\' : '/';
  const rawParts = currentPath.split(separator).filter(Boolean);
  
  const pathNodes = [];
  let accumulated = isWindows && currentPath.startsWith('\\\\') ? '\\\\' : (currentPath.startsWith('/') ? '/' : '');

  rawParts.forEach((part, index) => {
    if (isWindows && index === 0) {
      accumulated += part + '\\';
    } else {
      accumulated += (accumulated.endsWith(separator) ? '' : separator) + part;
    }
    pathNodes.push({
      name: part,
      fullPath: accumulated
    });
  });

  const folderName = rawParts.length > 0 ? rawParts[rawParts.length - 1] : 'This PC';

  return (
    <div className="bg-[#191919] px-3 py-1.5 border-b border-[#2d2d2d] flex items-center space-x-2 text-xs select-none">
      {/* Navigation Buttons: Back, Forward, Up, Refresh */}
      <div className="flex items-center space-x-0.5">
        <button
          disabled
          title="Back"
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>

        <button
          disabled
          title="Forward"
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onNavigateUp}
          disabled={pathNodes.length <= 1}
          title="Up to parent folder (Alt+Up)"
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onRefresh}
          title="Refresh (F5)"
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
        </button>
      </div>

      {/* Windows 11 Breadcrumb Address Bar */}
      <div className="flex-1 min-w-0 bg-[#2c2c2c] border border-[#3a3a3a] rounded-md px-2 py-1 flex items-center space-x-1.5 text-slate-200 transition-colors focus-within:border-blue-500 focus-within:bg-[#202020]">
        <Folder className="w-3.5 h-3.5 text-[#e5c07b] fill-[#e5c07b]/30 flex-shrink-0" />
        
        {isEditingPath ? (
          <form onSubmit={handlePathSubmit} className="flex-1">
            <input
              type="text"
              autoFocus
              value={editablePath}
              onChange={(e) => setEditablePath(e.target.value)}
              onBlur={() => setIsEditingPath(false)}
              className="w-full bg-transparent text-xs text-white outline-none font-sans"
            />
          </form>
        ) : (
          <div
            onClick={() => setIsEditingPath(true)}
            className="flex-1 flex items-center space-x-1 overflow-x-auto no-scrollbar cursor-text truncate text-slate-300 hover:text-white"
          >
            {pathNodes.map((node, index) => {
              const isLast = index === pathNodes.length - 1;
              return (
                <React.Fragment key={node.fullPath}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate(node.fullPath);
                    }}
                    className={`px-1 py-0.5 rounded hover:bg-white/10 font-medium truncate text-xs ${
                      isLast ? 'text-white font-semibold' : 'text-slate-300'
                    }`}
                  >
                    {node.name}
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
                </React.Fragment>
              );
            })}
          </div>
        )}

        <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0 cursor-pointer hover:text-white" />
      </div>

      {/* Windows 11 Search Bar */}
      <div className="w-64 bg-[#2c2c2c] border border-[#3a3a3a] rounded-md px-2.5 py-1 flex items-center space-x-2 focus-within:border-blue-500 focus-within:bg-[#202020] transition-colors">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${folderName}`}
          className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
        />
        {searchQuery ? (
          <button onClick={() => onSearchChange('')} className="text-slate-400 hover:text-white">
            <X className="w-3 h-3" />
          </button>
        ) : (
          <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        )}
      </div>
    </div>
  );
}
