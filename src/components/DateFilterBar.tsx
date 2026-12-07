import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';

export type DatePreset = 'Today' | 'Yesterday' | 'This Week' | 'This Month' | 'Last Month' | 'Custom' | 'All';

interface DateFilterBarProps {
  preset: DatePreset;
  onPresetChange: (preset: DatePreset) => void;
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  showFilters?: boolean;
  onToggleFilters?: () => void;
  customFrom?: string;
  customTo?: string;
  onCustomFromChange?: (val: string) => void;
  onCustomToChange?: (val: string) => void;
  subtitle?: string;
}

const PRESETS: DatePreset[] = ['Today', 'Yesterday', 'This Week', 'This Month', 'Last Month', 'Custom', 'All'];

export function matchesDatePreset(dateStr: string, preset: DatePreset, customFrom?: string, customTo?: string): boolean {
  if (preset === 'All') return true;
  if (!dateStr) return true;
  const today = new Date().toISOString().slice(0, 10);
  const d = new Date(dateStr);
  const now = new Date();

  if (preset === 'Today') return dateStr === today;
  if (preset === 'Yesterday') {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    return dateStr === y.toISOString().slice(0, 10);
  }
  if (preset === 'This Week') {
    const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7;
  }
  if (preset === 'This Month') {
    return dateStr.slice(0, 7) === today.slice(0, 7);
  }
  if (preset === 'Last Month') {
    const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
    return dateStr.slice(0, 7) === lm;
  }
  if (preset === 'Custom') {
    if (customFrom && dateStr < customFrom) return false;
    if (customTo && dateStr > customTo) return false;
    return true;
  }
  return true;
}

export default function DateFilterBar({
  preset,
  onPresetChange,
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  showFilters,
  onToggleFilters,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
}: DateFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => onPresetChange(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                preset === p
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 w-48 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-slate-400 focus:bg-white sm:w-56"
            />
          </div>
          {onToggleFilters && (
            <button
              onClick={onToggleFilters}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                showFilters
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Filters
            </button>
          )}
        </div>
      </div>

      {preset === 'Custom' && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs">
          <label className="flex items-center gap-1.5 text-slate-600">
            <span>From:</span>
            <input
              type="date"
              value={customFrom || ''}
              onChange={(e) => onCustomFromChange?.(e.target.value)}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
            />
          </label>
          <label className="flex items-center gap-1.5 text-slate-600">
            <span>To:</span>
            <input
              type="date"
              value={customTo || ''}
              onChange={(e) => onCustomToChange?.(e.target.value)}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
            />
          </label>
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
        <span className="font-semibold text-slate-700">{preset === 'All' ? 'All Time' : preset}</span>
        <button
          onClick={() => onPresetChange('Today')}
          className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
        >
          <RotateCcw className="h-3 w-3" />
          Reset to Today
        </button>
      </div>
    </div>
  );
}
