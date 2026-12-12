import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Printer } from 'lucide-react';
import { DashboardAnalytics, StudentResponse } from '../types/dashboard';
import {
  exportAccommodationCsv,
  exportDateAvailabilityCsv,
  exportDestinationsCsv,
  exportFilteredResponsesCsv,
  exportSuggestionsCsv,
  exportTransportCsv,
} from '../utils/export';

interface ExportMenuProps {
  filteredResponses: StudentResponse[];
  analytics: DashboardAnalytics;
  disabled?: boolean;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  filteredResponses,
  analytics,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-medium text-emerald-900 transition-all hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 whitespace-nowrap shrink-0 blue:border-blue-200 blue:bg-white blue:text-blue-900 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#0e1e1a] dark:text-emerald-100 dark:hover:bg-emerald-900/40"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">CSV</span>
        <ChevronDown className="h-3.5 w-3.5 text-emerald-600/70 blue:text-blue-600/70" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-64 rounded-xl border border-emerald-900/15 bg-white p-1.5 shadow-xl z-40 blue:border-blue-200 blue:bg-white dark:border-emerald-800/60 dark:bg-[#0e1e1a]"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-medium text-emerald-700/70 dark:text-emerald-300/70">
            CSV Exports (Filtered Scope)
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportFilteredResponsesCsv(filteredResponses))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Filtered Student Responses</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {filteredResponses.length}
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportDestinationsCsv(analytics))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Destination Popularity</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportDateAvailabilityCsv(analytics))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Date Availability</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportTransportCsv(analytics))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Transport Preferences</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportAccommodationCsv(analytics))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Accommodation Preferences</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => exportSuggestionsCsv(filteredResponses))}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Student Suggestions</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {analytics.suggestions.totalWithSuggestions}
            </span>
          </button>
          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => window.print())}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5 text-slate-400" />
            <span>Print Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
