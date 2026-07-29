import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ query, onQueryChange }) {
  return (
    <div className="px-3 py-1.5 bg-slate-900/40 border-b border-white/5">
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Filter files or folders..."
          className="w-full pl-8 pr-7 py-1 bg-slate-950/60 border border-white/10 rounded-md text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            className="absolute right-2 text-slate-500 hover:text-slate-300 p-0.5 rounded-full"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
