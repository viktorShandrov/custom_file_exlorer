import React, { useState, useRef } from 'react';
import {
  Folder,
  FileText,
  FileCode,
  File,
  Image,
  Archive,
  Music,
  Video,
  Terminal,
  Code
} from 'lucide-react';

function getWindowsFileType(item) {
  if (item.isDirectory) return 'File folder';

  const ext = (item.ext || '').toLowerCase();
  switch (ext) {
    case 'gitignore':
      return 'Git Ignore Source File';
    case 'ps1':
      return 'Windows PowerShell Script';
    case 'html':
      return 'Chrome HTML Document';
    case 'json':
      return 'JSON Source File';
    case 'js':
    case 'jsx':
      return 'JavaScript Source File';
    case 'ts':
    case 'tsx':
      return 'TypeScript Source File';
    case 'md':
      return 'MD File';
    case 'bat':
    case 'cmd':
      return 'Windows Batch File';
    case 'vbs':
      return 'VBScript Script File';
    case 'css':
      return 'Cascading Style Sheet Source File';
    case 'txt':
      return 'Text Document';
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'svg':
    case 'webp':
      return `${ext.toUpperCase()} File`;
    case 'exe':
      return 'Application';
    case 'zip':
    case 'rar':
    case '7z':
      return 'Compressed (zipped) Folder';
    default:
      return ext ? `${ext.toUpperCase()} File` : 'File';
  }
}

function getWindowsFileIcon(item) {
  if (item.isDirectory) {
    return (
      <div className="relative flex items-center justify-center flex-shrink-0">
        <Folder className="w-4 h-4 text-[#e5c07b] fill-[#e5c07b]/40 stroke-[#d19a66]" />
      </div>
    );
  }

  const ext = (item.ext || '').toLowerCase();
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext)) {
    return <Image className="w-4 h-4 text-[#98c379] flex-shrink-0" />;
  }
  if (['js', 'jsx', 'ts', 'tsx', 'json'].includes(ext)) {
    return <FileCode className="w-4 h-4 text-[#e5c07b] flex-shrink-0" />;
  }
  if (['html', 'css'].includes(ext)) {
    return <Code className="w-4 h-4 text-[#61afef] flex-shrink-0" />;
  }
  if (['ps1', 'bat', 'vbs', 'sh'].includes(ext)) {
    return <Terminal className="w-4 h-4 text-[#61afef] flex-shrink-0" />;
  }
  if (['md', 'txt', 'gitignore'].includes(ext)) {
    return <FileText className="w-4 h-4 text-[#abb2bf] flex-shrink-0" />;
  }

  return <File className="w-4 h-4 text-[#abb2bf] flex-shrink-0" />;
}

function formatWindowsSize(bytes) {
  if (bytes === undefined || bytes === null || bytes === 0) return '0 bytes';
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) {
    const kb = (bytes / 1024).toFixed(2);
    return `${parseFloat(kb)} KB`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(2);
  return `${parseFloat(mb)} MB`;
}

function formatWindowsDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
}

export default function FileList({
  files = [],
  selectedPaths,
  onSelectPaths,
  onItemClick,
  onItemContextMenu,
  onBackgroundContextMenu,
  onDropOnFolder,
  viewMode = 'details'
}) {
  const [dragOverFolder, setDragOverFolder] = useState(null);
  const containerRef = useRef(null);

  // Rubberband drag selection state
  const [selectionBox, setSelectionBox] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const startCoords = useRef({ x: 0, y: 0, clientX: 0, clientY: 0 });

  const handleContainerContextMenu = (e) => {
    if (e.target.closest('[data-file-path]')) return;
    e.preventDefault();
    if (onBackgroundContextMenu) {
      onBackgroundContextMenu(e);
    }
  };

  if (files.length === 0) {
    return (
      <div
        onContextMenu={handleContainerContextMenu}
        className="h-full w-full flex flex-col items-center justify-center text-slate-500 text-xs py-8 select-none bg-[#191919]"
      >
        <Folder className="w-10 h-10 stroke-[1.2] text-[#e5c07b] opacity-40 mb-2" />
        <p className="text-slate-400">This folder is empty.</p>
      </div>
    );
  }

  // Multi-selection click handler (Single click selects item)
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
      // Single click strictly selects item
      onSelectPaths(new Set([item.path]));
    }
  };

  // Double-click handler: Open folder or launch file
  const handleItemDoubleClick = (e, item) => {
    if (e.target.closest('button')) return;
    onItemClick(item);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button')) return;
    if (!containerRef.current) return;

    const clickedItemEl = e.target.closest('[data-file-path]');
    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left + containerRef.current.scrollLeft;
    const startY = e.clientY - rect.top + containerRef.current.scrollTop;

    startCoords.current = { x: startX, y: startY, clientX: e.clientX, clientY: e.clientY };
    setIsSelecting(true);
    setSelectionBox({ left: startX, top: startY, width: 0, height: 0 });

    if (!clickedItemEl && !e.ctrlKey && !e.shiftKey) {
      onSelectPaths(new Set());
    }
  };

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

  const handleMouseUp = () => {
    if (isSelecting) {
      setIsSelecting(false);
      setSelectionBox(null);
    }
  };

  const handleDragStart = (e, item) => {
    let payloadPaths = [item.path];
    if (selectedPaths.has(item.path) && selectedPaths.size > 1) {
      payloadPaths = Array.from(selectedPaths);
    }
    e.dataTransfer.setData('text/plain', JSON.stringify(payloadPaths));
    e.dataTransfer.setData('application/json', JSON.stringify(payloadPaths));
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={handleContainerContextMenu}
      className="h-full w-full overflow-y-auto relative select-none bg-[#191919] font-sans text-xs text-[#cccccc]"
    >
      {/* Rubberband Selection Box */}
      {selectionBox && (
        <div
          style={{
            left: `${selectionBox.left}px`,
            top: `${selectionBox.top}px`,
            width: `${selectionBox.width}px`,
            height: `${selectionBox.height}px`
          }}
          className="absolute z-30 border border-[#0078d4] bg-[#0078d4]/20 rounded pointer-events-none"
        />
      )}

      {/* Windows 11 Details Table View */}
      {viewMode === 'details' && (
        <table className="w-full text-left border-collapse select-none">
          <thead className="bg-[#191919] border-b border-[#2d2d2d] text-xs text-[#a0a0a0] sticky top-0 backdrop-blur-md z-10 font-normal">
            <tr>
              <th className="px-4 py-2 font-normal w-[40%] hover:bg-white/5 cursor-pointer">
                <span>Name</span>
              </th>
              <th className="px-4 py-2 font-normal w-[25%] hover:bg-white/5 cursor-pointer">
                <span>Date modified</span>
              </th>
              <th className="px-4 py-2 font-normal w-[22%] hover:bg-white/5 cursor-pointer">
                <span>Type</span>
              </th>
              <th className="px-4 py-2 font-normal w-[13%] text-left hover:bg-white/5 cursor-pointer">
                <span>Size</span>
              </th>
            </tr>
          </thead>
          <tbody>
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
                  onDoubleClick={(e) => handleItemDoubleClick(e, item)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (!selectedPaths.has(item.path)) {
                      onSelectPaths(new Set([item.path]));
                    }
                    onItemContextMenu(e, item);
                  }}
                  className={`group cursor-pointer transition-colors ${
                    isTargetOver
                      ? 'bg-[#004578]/60 border border-[#0078d4]'
                      : isSelected
                      ? 'bg-[#004578] text-white'
                      : 'hover:bg-[#2a2a2a]'
                  }`}
                >
                  <td className="px-4 py-1.5 font-sans">
                    <div className="flex items-center space-x-2.5 truncate pointer-events-none">
                      {getWindowsFileIcon(item)}
                      <span className="truncate text-[#ffffff] font-normal">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-1.5 text-[#a0a0a0] truncate pointer-events-none">
                    {formatWindowsDate(item.mtime)}
                  </td>
                  <td className="px-4 py-1.5 text-[#a0a0a0] truncate pointer-events-none">
                    {getWindowsFileType(item)}
                  </td>
                  <td className="px-4 py-1.5 text-[#a0a0a0] truncate pointer-events-none">
                    {item.isDirectory ? '' : formatWindowsSize(item.size)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* Grid Icons View */}
      {viewMode === 'grid' && (
        <div className="p-4 grid grid-cols-4 sm:grid-cols-6 gap-3">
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
                onDoubleClick={(e) => handleItemDoubleClick(e, item)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!selectedPaths.has(item.path)) {
                    onSelectPaths(new Set([item.path]));
                  }
                  onItemContextMenu(e, item);
                }}
                className={`group flex flex-col items-center justify-center p-3 rounded-md border border-transparent cursor-pointer transition-all text-center ${
                  isTargetOver
                    ? 'bg-[#004578]/60 border-[#0078d4]'
                    : isSelected
                    ? 'bg-[#004578] border-[#0078d4] text-white'
                    : 'hover:bg-[#2a2a2a]'
                }`}
              >
                <div className="mb-2 pointer-events-none scale-125">
                  {getWindowsFileIcon(item)}
                </div>
                <span className="text-xs text-white truncate w-full px-1 pointer-events-none">
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
