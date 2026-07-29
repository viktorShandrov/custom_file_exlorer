import React from 'react';
import { ChevronRight, ArrowLeft, Home } from 'lucide-react';

export default function Breadcrumbs({ currentPath, onNavigate, onNavigateUp, onGoHome }) {
  if (!currentPath) return null;

  // Split path supporting both Windows (C:\path\to) and Unix (/path/to)
  const isWindows = currentPath.includes('\\');
  const separator = isWindows ? '\\' : '/';
  
  const rawParts = currentPath.split(separator).filter(Boolean);
  
  // Format segments with target full paths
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

  return (
    <div className="flex items-center px-3 py-1.5 bg-slate-900/60 border-b border-white/5 text-xs text-slate-400 overflow-x-auto no-scrollbar space-x-1">
      {/* Back button */}
      <button
        onClick={onNavigateUp}
        disabled={pathNodes.length <= 1}
        title="Go Up One Directory"
        className="p-1 rounded hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors"
      >
        <ArrowLeft className="w-3 h-3" />
      </button>

      {/* Home button */}
      <button
        onClick={onGoHome}
        title="Go to Initial Directory"
        className="p-1 rounded hover:bg-white/10 hover:text-white transition-colors"
      >
        <Home className="w-3 h-3" />
      </button>

      <span className="text-slate-600">/</span>

      {/* Path Breadcrumbs list */}
      <div className="flex items-center space-x-1 whitespace-nowrap overflow-x-auto">
        {pathNodes.map((node, index) => {
          const isLast = index === pathNodes.length - 1;
          return (
            <React.Fragment key={node.fullPath}>
              <button
                onClick={() => !isLast && onNavigate(node.fullPath)}
                disabled={isLast}
                className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  isLast
                    ? 'text-blue-400 font-semibold bg-blue-500/10 cursor-default'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/10'
                }`}
              >
                {node.name}
              </button>
              {!isLast && <ChevronRight className="w-3 h-3 text-slate-600 flex-shrink-0" />}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
