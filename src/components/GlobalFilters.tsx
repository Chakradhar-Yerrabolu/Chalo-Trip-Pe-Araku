import React, { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { AvailabilityStatus, FilterState, InterestStatus } from '../types/dashboard';

interface FilterOptions {
  destinations: string[];
  day2Options: string[];
  transportOptions: string[];
  accommodationOptions: string[];
}

interface GlobalFiltersProps {
  filters: FilterState;
  onFilterChange: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onReset: () => void;
  isFiltered: boolean;
  totalCount: number;
  filteredCount: number;
  options: FilterOptions;
}

export const GlobalFilters: React.FC<GlobalFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  isFiltered,
  totalCount,
  filteredCount,
  options,
}) => {
  const [expandedMobile, setExpandedMobile] = useState(false);

  const activeFilterCount = [
    filters.search.trim().length > 0,
    filters.interest !== 'all',
    filters.dateJan19_20 !== 'all',
    filters.dateJan21_22 !== 'all',
    filters.dateJan23_24 !== 'all',
    filters.destination !== 'all',
    filters.day2 !== 'all',
    filters.transport !== 'all',
    filters.accommodation !== 'all',
  ].filter(Boolean).length;

  const selectClass =
    'h-10 sm:h-9 w-full rounded-lg border border-emerald-900/15 bg-white px-2.5 text-xs text-emerald-950 transition-colors hover:border-emerald-400 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:bg-white blue:text-slate-900 blue:hover:border-blue-400 blue:focus:border-blue-600 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100';

  return (
    <section
      aria-label="Global dashboard filters"
      className="no-print araku-card-hover rounded-xl border border-emerald-900/10 bg-white p-3.5 shadow-xs blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-700/50 blue:text-blue-500/70 dark:text-emerald-400/50"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Search student name, destination, or suggestion..."
            aria-label="Search student responses"
            className="h-10 sm:h-9 w-full rounded-lg border border-emerald-900/15 bg-[#f6fbf8] pl-8 pr-3 text-xs text-emerald-950 placeholder:text-emerald-700/45 focus:border-emerald-600 focus:bg-white focus:outline-none blue:border-blue-200 blue:bg-blue-50/50 blue:text-slate-900 blue:placeholder:text-slate-400 blue:focus:border-blue-600 blue:focus:bg-white dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-emerald-800/75 tabular-nums blue:text-slate-600 dark:text-emerald-300/75">
            Showing <strong className="font-semibold text-emerald-950 blue:text-blue-800 dark:text-emerald-50">{filteredCount}</strong> of{' '}
            <strong className="font-semibold text-emerald-950 blue:text-blue-800 dark:text-emerald-50">{totalCount}</strong>
          </span>

          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-medium text-emerald-900 transition-all hover:border-emerald-400 hover:bg-emerald-50 whitespace-nowrap shrink-0 blue:border-blue-200 blue:bg-yellow-50 blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100 dark:hover:bg-emerald-900/40"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset All Filters</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpandedMobile((v) => !v)}
            aria-expanded={expandedMobile}
            className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-medium text-emerald-900 transition-all hover:border-emerald-400 hover:bg-emerald-50 lg:hidden whitespace-nowrap shrink-0 blue:border-blue-200 blue:bg-white blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100 dark:hover:bg-emerald-900/40"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            {expandedMobile ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div
        className={`mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-8 ${
          expandedMobile ? 'grid' : 'hidden lg:grid'
        }`}
      >
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Interest
          </label>
          <select
            value={filters.interest}
            onChange={(e) =>
              onFilterChange('interest', e.target.value as InterestStatus | 'all')
            }
            className={selectClass}
          >
            <option value="all">All interest</option>
            <option value="Yes">Yes</option>
            <option value="Maybe">May be</option>
            <option value="No">No</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Jan 19–20
          </label>
          <select
            value={filters.dateJan19_20}
            onChange={(e) =>
              onFilterChange(
                'dateJan19_20',
                e.target.value as AvailabilityStatus | 'all'
              )
            }
            className={selectClass}
          >
            <option value="all">Any status</option>
            <option value="Available">Available</option>
            <option value="Not Available">Not Available</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Jan 21–22
          </label>
          <select
            value={filters.dateJan21_22}
            onChange={(e) =>
              onFilterChange(
                'dateJan21_22',
                e.target.value as AvailabilityStatus | 'all'
              )
            }
            className={selectClass}
          >
            <option value="all">Any status</option>
            <option value="Available">Available</option>
            <option value="Not Available">Not Available</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Jan 23–24
          </label>
          <select
            value={filters.dateJan23_24}
            onChange={(e) =>
              onFilterChange(
                'dateJan23_24',
                e.target.value as AvailabilityStatus | 'all'
              )
            }
            className={selectClass}
          >
            <option value="all">Any status</option>
            <option value="Available">Available</option>
            <option value="Not Available">Not Available</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Destination
          </label>
          <select
            value={filters.destination}
            onChange={(e) => onFilterChange('destination', e.target.value)}
            className={selectClass}
          >
            <option value="all">All places</option>
            {options.destinations.map((dest) => (
              <option key={dest} value={dest}>
                {dest}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Day 2 Option
          </label>
          <select
            value={filters.day2}
            onChange={(e) => onFilterChange('day2', e.target.value)}
            className={selectClass}
          >
            <option value="all">All Day 2</option>
            {options.day2Options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Transport
          </label>
          <select
            value={filters.transport}
            onChange={(e) => onFilterChange('transport', e.target.value)}
            className={selectClass}
          >
            <option value="all">All modes</option>
            {options.transportOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Accommodation
          </label>
          <select
            value={filters.accommodation}
            onChange={(e) => onFilterChange('accommodation', e.target.value)}
            className={selectClass}
          >
            <option value="all">All stays</option>
            {options.accommodationOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};
