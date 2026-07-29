import React, { useState, useRef } from 'react';
import {
  Folder,
  File,
  Image,
  Code2,
  FileText,
  Archive,
  Music,
  Video,
  Terminal,
  ExternalLink,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';

function getFileIcon(item, size = 1) {
  const iconSizes = {
    1: 'w-4 h-4',
    2: 'w-6 h-6',
    3: 'w-10 h-10'
  };
  const cls = `${iconSizes[size] || 'w-4 h-4'} flex-shrink-0`;

  if (item.isDirectory) {
    return <Folder className={`${cls} text-amber-400`} />;
  }

  const ext = item.ext;

  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'].includes(ext)) {
    return <Image className={`${cls} text-emerald-400`} />;
  }
  if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'cpp', 'c', 'cs', 'java', 'php', 'rb'].includes(ext)) {
    return <Code2 className={`${cls} text-cyan-400`} />;
  }
  if (['pdf', 'doc', 'docx', 'txt', 'md', 'csv', 'xlsx', 'pptx'].includes(ext)) {
    return <FileText className={`${cls} text-blue-400`} />;
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
    return <Archive className={`${cls} text-purple-400`} />;
  }
  if (['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg'].includes(ext)) {
    return <Music className={`${cls} text-pink-400`} />;
  }
  if (['mp4', 'mkv', 'avi', 'mov', 'webm'].includes(ext)) {
    return <Video className={`${cls} text-rose-400`} />;
  }
  if (['exe', 'msi', 'bat', 'cmd', 'ps1', 'sh'].includes(ext)) {
    return <Terminal className={`${cls} text-orange-400`} />;
  }

  return <File className={`${cls} text-slate-400`} />;
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function FileList({
  files,
  selectedPaths,
  onSelectPaths,
  onItemClick,
  onShowInFolder,
  onItemContextMenu,
  onDropOnFolder,
  viewMode = 'list',
  itemSize = 1
}) {
  const [dragOverFolder, setDragOverFolder] = useState(null);
  const containerRef = useRef(null);

  // Rubberband drag selection state
  const [selectionBox, setSelectionBox] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const startCoords = useRef({ x: 0, y: 0, clientX: 0, clientY: 0 });

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-xs py-8 select-none">
        <Folder className="w-8 h-8 stroke-[1.5] text-slate-600 mb-2 opacity-50" />
        <p>No items found</p>
      </div>
    );
  }

  // Multi-selection click handler
  const handleItemSelectClick = (e, item, index) => {
    if (e.target.closest('button')) return;

    if (e.ctrlKey || e.metaKey) {
      const next = new Set(selectedPaths);
      if (next.has(item.path)) {
        next.delete(item.path);
      } else {
        next.add(item.path);
      }
      onSelectPaths(next);
    } else if (e.shiftKey && selectedPaths.size > 0) {
      const lastSelected = Array.from(selectedPaths).pop();
      const lastIndex = files.findIndex((f) => f.path === lastSelected);
      const start = Math.min(lastIndex >= 0 ? lastIndex : 0, index);
      const end = Math.max(lastIndex >= 0 ? lastIndex : 0, index);
      const next = new Set(selectedPaths);

      for (let i = start; i <= end; i++) {
        next.add(files[i].path);
      }
      onSelectPaths(next);
    } else {
      if (selectedPaths.size > 1 && selectedPaths.has(item.path)) {
        return;
      }
      onItemClick(item);
    }
  };

  // Rubberband Drag Selection Start (Triggered when clicking anywhere on container background)
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button')) return;

    if (!containerRef.current) return;

    // Check if user clicked directly on an item element vs the free background space
    const clickedItemEl = e.target.closest('[data-file-path]');

    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left + containerRef.current.scrollLeft;
    const startY = e.clientY - rect.top + containerRef.current.scrollTop;

    startCoords.current = {
      x: startX,
      y: startY,
      clientX: e.clientX,
      clientY: e.clientY
    };

    setIsSelecting(true);
    setSelectionBox({ left: startX, top: startY, width: 0, height: 0 });

    // If clicking on free space (or non-item background), clear selection unless Ctrl/Shift
    if (!clickedItemEl && !e.ctrlKey && !e.shiftKey) {
      onSelectPaths(new Set());
    }
  };

  // Rubberband Drag Selection Move
  const handleMouseMove = (e) => {
    if (!isSelecting || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left + containerRef.current.scrollLeft;
    const currentY = e.clientY - rect.top + containerRef.current.scrollTop;

    const left = Math.min(startCoords.current.x, currentX);
    const top = Math.min(startCoords.current.y, currentY);
    const width = Math.abs(currentX - startCoords.current.x);
    const height = Math.abs(currentY - startCoords.current.y);

    setSelectionBox({ left, top, width, height });

    // Calculate collision rectangle
    const boxRect = {
      left: Math.min(startCoords.current.clientX, e.clientX),
      top: Math.min(startCoords.current.clientY, e.clientY),
      right: Math.max(startCoords.current.clientX, e.clientX),
      bottom: Math.max(startCoords.current.clientY, e.clientY)
    };

    const selected = new Set(e.ctrlKey ? selectedPaths : []);
    const itemElements = containerRef.current.querySelectorAll('[data-file-path]');

    itemElements.forEach((el) => {
      const elRect = el.getBoundingClientRect();
      const isIntersecting = !(
        elRect.right < boxRect.left ||
        elRect.left > boxRect.right ||
        elRect.bottom < boxRect.top ||
        elRect.top > boxRect.bottom
      );

      const itemPath = el.getAttribute('data-file-path');
      if (isIntersecting && itemPath) {
        selected.add(itemPath);
      }
    });

    onSelectPaths(selected);
  };

  // Rubberband Mouse Up
  const handleMouseUp = () => {
    if (isSelecting) {
      setIsSelecting(false);
      setSelectionBox(null);
    }
  };

  // Drag start handler for single or multi-selected items
  const handleDragStart = (e, item) => {
    let payloadPaths = [item.path];
    if (selectedPaths.has(item.path) && selectedPaths.size > 1) {
      payloadPaths = Array.from(selectedPaths);
    }
    e.dataTransfer.setData('text/plain', JSON.stringify(payloadPaths));
    e.dataTransfer.setData('application/json', JSON.stringify(payloadPaths));
  };

  // Sizing mapping
  const pyMap = { 1: 'py-1.5', 2: 'py-2.5', 3: 'py-3.5' };
  const textMap = { 1: 'text-xs', 2: 'text-sm', 3: 'text-base' };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="h-full w-full overflow-y-auto relative select-none pr-8 pb-12" // Generous right and bottom free space like File Explorer
    >
      {/* Selection Box Overlay */}
      {selectionBox && (
        <div
          style={{
            left: `${selectionBox.left}px`,
            top: `${selectionBox.top}px`,
            width: `${selectionBox.width}px`,
            height: `${selectionBox.height}px`
          }}
          className="absolute z-30 border border-blue-400 bg-blue-500/20 rounded pointer-events-none"
        />
      )}

      {/* ---------------- VIEW MODE 1: COMPACT LIST ---------------- */}
      {viewMode === 'list' && (
        <ul className="divide-y divide-white/5 py-1 pr-4">
          {files.map((item, idx) => {
            const isSelected = selectedPaths.has(item.path);
            const isTargetOver = dragOverFolder === item.path;

            return (
              <li
                key={item.path}
                data-file-path={item.path}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                onDragOver={(e) => {
                  if (item.isDirectory) {
                    e.preventDefault();
                    setDragOverFolder(item.path);
                  }
                }}
                onDragLeave={() => {
                  if (item.isDirectory) setDragOverFolder(null);
                }}
                onDrop={(e) => {
                  if (item.isDirectory) {
                    e.preventDefault();
                    setDragOverFolder(null);
                    const rawData = e.dataTransfer.getData('text/plain');
                    let sources = [];
                    try {
                      sources = JSON.parse(rawData);
                    } catch {
                      sources = [rawData];
                    }
                    const nativeFiles = Array.from(e.dataTransfer.files).map((f) => f.path);
                    onDropOnFolder(sources.length > 0 ? sources : nativeFiles, item.path);
                  }
                }}
                onClick={(e) => handleItemSelectClick(e, item, idx)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!selectedPaths.has(item.path)) {
                    onSelectPaths(new Set([item.path]));
                  }
                  onItemContextMenu(e, item);
                }}
                className={`group flex items-center justify-between px-3 ${pyMap[itemSize]} ${textMap[itemSize]} rounded-md cursor-pointer transition-colors ${
                  isTargetOver
                    ? 'bg-blue-600/40 border border-blue-400'
                    : isSelected
                    ? 'bg-blue-600/30 text-white font-medium'
                    : 'hover:bg-white/10 active:bg-white/15'
                }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0 pr-2 pointer-events-none">
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                  {getFileIcon(item, itemSize)}
                  <span
                    className={`truncate ${
                      item.isDirectory
                        ? 'font-medium text-slate-200 group-hover:text-blue-300'
                        : 'text-slate-300 group-hover:text-white'
                    }`}
                    title={item.name}
                  >
                    {item.name}
                  </span>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  {!item.isDirectory && (
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-400 pointer-events-none">
                      {formatBytes(item.size)}
                    </span>
                  )}

                  {item.isDirectory ? (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-transform pointer-events-none" />
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowInFolder(item.path);
                      }}
                      title="Show in File Explorer"
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/20 rounded text-slate-400 hover:text-white transition-opacity"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* ---------------- VIEW MODE 2: DETAILS TABLE ---------------- */}
      {viewMode === 'details' && (
        <div className="pr-4">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className="bg-slate-900/80 border-b border-white/10 text-[11px] text-slate-400 sticky top-0 backdrop-blur-md z-10">
              <tr>
                <th className="px-3 py-1.5 font-semibold">Name</th>
                <th className="px-3 py-1.5 font-semibold w-20">Size</th>
                <th className="px-3 py-1.5 font-semibold w-28">Modified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {files.map((item, idx) => {
                const isSelected = selectedPaths.has(item.path);
                const isTargetOver = dragOverFolder === item.path;

                return (
                  <tr
                    key={item.path}
                    data-file-path={item.path}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item)}
                    onDragOver={(e) => {
                      if (item.isDirectory) {
                        e.preventDefault();
                        setDragOverFolder(item.path);
                      }
                    }}
                    onDragLeave={() => {
                      if (item.isDirectory) setDragOverFolder(null);
                    }}
                    onDrop={(e) => {
                      if (item.isDirectory) {
                        e.preventDefault();
                        setDragOverFolder(null);
                        const rawData = e.dataTransfer.getData('text/plain');
                        let sources = [];
                        try {
                          sources = JSON.parse(rawData);
                        } catch {
                          sources = [rawData];
                        }
                        const nativeFiles = Array.from(e.dataTransfer.files).map((f) => f.path);
                        onDropOnFolder(sources.length > 0 ? sources : nativeFiles, item.path);
                      }
                    }}
                    onClick={(e) => handleItemSelectClick(e, item, idx)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (!selectedPaths.has(item.path)) {
                        onSelectPaths(new Set([item.path]));
                      }
                      onItemContextMenu(e, item);
                    }}
                    className={`group cursor-pointer transition-colors ${
                      isTargetOver
                        ? 'bg-blue-600/40'
                        : isSelected
                        ? 'bg-blue-600/30 text-white font-medium'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center space-x-2 truncate pointer-events-none">
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                        {getFileIcon(item, itemSize)}
                        <span className="truncate">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-[11px] text-slate-400 truncate pointer-events-none">
                      {item.isDirectory ? 'Folder' : formatBytes(item.size)}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-slate-400 truncate pointer-events-none">
                      {formatDate(item.mtime)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------------- VIEW MODE 3: GRID CARDS ---------------- */}
      {viewMode === 'grid' && (
        <div
          className={`p-2 pr-6 grid gap-2 ${
            itemSize === 1
              ? 'grid-cols-3'
              : itemSize === 2
              ? 'grid-cols-2'
              : 'grid-cols-1'
          }`}
        >
          {files.map((item, idx) => {
            const isSelected = selectedPaths.has(item.path);
            const isTargetOver = dragOverFolder === item.path;

            return (
              <div
                key={item.path}
                data-file-path={item.path}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                onDragOver={(e) => {
                  if (item.isDirectory) {
                    e.preventDefault();
                    setDragOverFolder(item.path);
                  }
                }}
                onDragLeave={() => {
                  if (item.isDirectory) setDragOverFolder(null);
                }}
                onDrop={(e) => {
                  if (item.isDirectory) {
                    e.preventDefault();
                    setDragOverFolder(null);
                    const rawData = e.dataTransfer.getData('text/plain');
                    let sources = [];
                    try {
                      sources = JSON.parse(rawData);
                    } catch {
                      sources = [rawData];
                    }
                    const nativeFiles = Array.from(e.dataTransfer.files).map((f) => f.path);
                    onDropOnFolder(sources.length > 0 ? sources : nativeFiles, item.path);
                  }
                }}
                onClick={(e) => handleItemSelectClick(e, item, idx)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!selectedPaths.has(item.path)) {
                    onSelectPaths(new Set([item.path]));
                  }
                  onItemContextMenu(e, item);
                }}
                className={`group flex flex-col items-center justify-center p-3 rounded-lg border border-white/5 cursor-pointer transition-all text-center relative ${
                  isTargetOver
                    ? 'bg-blue-600/40 border-blue-400'
                    : isSelected
                    ? 'bg-blue-600/30 border-blue-500/50 text-white'
                    : 'bg-slate-900/40 hover:bg-white/10 hover:border-white/15'
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 absolute top-1.5 right-1.5" />
                )}
                <div className="mb-2 pointer-events-none">{getFileIcon(item, itemSize === 1 ? 2 : itemSize === 2 ? 3 : 3)}</div>
                <span className="text-xs text-slate-200 truncate w-full px-1 font-medium pointer-events-none">
                  {item.name}
                </span>
                {!item.isDirectory && (
                  <span className="text-[10px] text-slate-500 mt-0.5 pointer-events-none">
                    {formatBytes(item.size)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
