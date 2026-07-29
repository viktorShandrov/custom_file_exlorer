import React from 'react';
import { List, Table, LayoutGrid, ZoomIn, CheckSquare, Square } from 'lucide-react';

export default function ViewControls({
  viewMode,
  onViewModeChange,
  itemSize,
  onItemSizeChange,
  totalItems,
  selectedCount,
  onSelectAll,
  onClearSelection
}) {
  return (
    <div className="px-3 py-1.5 bg-slate-900/60 border-b border-white/5 flex items-center justify-between text-xs text-slate-400 select-none">
      {/* Left: Multi-select status & Select All */}
      <div className="flex items-center space-x-2">
        {selectedCount > 0 ? (
          <div className="flex items-center space-x-1.5 bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30 font-medium text-[11px]">
            <span>{selectedCount} selected</span>
            <button
              onClick={onClearSelection}
              className="ml-1 text-slate-400 hover:text-white"
              title="Clear selection"
            >
              ×
            </button>
          </div>
        ) : (
          <button
            onClick={onSelectAll}
            className="flex items-center space-x-1 hover:text-white text-[11px] transition-colors"
            title="Select all items in current folder"
          >
            <Square className="w-3 h-3" />
            <span>Select All</span>
          </button>
        )}
      </div>

      {/* Right: View Mode Toggle & Size Controller */}
      <div className="flex items-center space-x-3">
        {/* Item Size Controller Slider */}
        <div className="flex items-center space-x-1.5">
          <ZoomIn className="w-3 h-3 text-slate-500" />
          <input
            type="range"
            min="1"
            max="3"
            step="1"
            value={itemSize}
            onChange={(e) => onItemSizeChange(Number(e.target.value))}
            title={`Item Size: ${itemSize === 1 ? 'Small' : itemSize === 2 ? 'Medium' : 'Large'}`}
            className="w-14 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        <div className="w-px h-3 bg-white/10" />

        {/* View Mode Buttons */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onViewModeChange('list')}
            title="List View"
            className={`p-1 rounded transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600/30 text-blue-400 font-semibold'
                : 'hover:bg-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onViewModeChange('details')}
            title="Details Table View"
            className={`p-1 rounded transition-colors ${
              viewMode === 'details'
                ? 'bg-blue-600/30 text-blue-400 font-semibold'
                : 'hover:bg-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onViewModeChange('grid')}
            title="Grid Cards View"
            className={`p-1 rounded transition-colors ${
              viewMode === 'grid'
                ? 'bg-blue-600/30 text-blue-400 font-semibold'
                : 'hover:bg-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
