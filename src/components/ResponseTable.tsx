import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Columns3,
} from 'lucide-react';
import { AvailabilityStatus, InterestStatus, StudentResponse } from '../types/dashboard';

interface ResponseTableProps {
  responses: StudentResponse[];
  onViewDetail: (student: StudentResponse) => void;
}

type SortKey =
  | 'rowNumber'
  | 'name'
  | 'interest'
  | 'jan19_20'
  | 'jan21_22'
  | 'jan23_24'
  | 'day2'
  | 'transport';

type ColumnId =
  | 'name'
  | 'interest'
  | 'jan19_20'
  | 'jan21_22'
  | 'jan23_24'
  | 'day2'
  | 'transport'
  | 'accommodation'
  | 'places'
  | 'suggestions';

const ALL_COLUMNS: Array<{ id: ColumnId; label: string }> = [
  { id: 'name', label: 'Name' },
  { id: 'interest', label: 'Interest' },
  { id: 'jan19_20', label: 'Jan 19–20' },
  { id: 'jan21_22', label: 'Jan 21–22' },
  { id: 'jan23_24', label: 'Jan 23–24' },
  { id: 'day2', label: 'Day 2' },
  { id: 'transport', label: 'Transport' },
  { id: 'accommodation', label: 'Accommodation' },
  { id: 'places', label: 'Mandatory Places' },
  { id: 'suggestions', label: 'Suggestions' },
];

function interestColor(val: InterestStatus): string {
  if (val === 'Yes') return 'text-emerald-700 dark:text-emerald-400';
  if (val === 'Maybe') return 'text-amber-700 dark:text-amber-300';
  if (val === 'No') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-500 dark:text-slate-400';
}

function availColor(val: AvailabilityStatus): string {
  if (val === 'Available') return 'text-emerald-700 dark:text-emerald-400';
  if (val === 'Not Available') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-400';
}

export const ResponseTable: React.FC<ResponseTableProps> = ({
  responses,
  onViewDetail,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('rowNumber');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState<number>(1);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Set<ColumnId>>(
    () => new Set(ALL_COLUMNS.map((c) => c.id))
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortedResponses = useMemo(() => {
    const copy = [...responses];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'rowNumber') cmp = a.rowNumber - b.rowNumber;
      else if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'interest') cmp = a.interest.localeCompare(b.interest);
      else if (sortKey === 'jan19_20')
        cmp = a.dates.jan19_20.localeCompare(b.dates.jan19_20);
      else if (sortKey === 'jan21_22')
        cmp = a.dates.jan21_22.localeCompare(b.dates.jan21_22);
      else if (sortKey === 'jan23_24')
        cmp = a.dates.jan23_24.localeCompare(b.dates.jan23_24);
      else if (sortKey === 'day2') cmp = a.day2.localeCompare(b.day2);
      else if (sortKey === 'transport') cmp = a.transport.localeCompare(b.transport);

      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [responses, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedResponses.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = sortedResponses.slice(startIdx, startIdx + pageSize);

  const toggleRowExpand = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleColumn = (id: ColumnId) => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(id) && next.size > 1) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleCount = visibleColumns.size + 2; // expand + action columns

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
    );
  };

  return (
    <div className="rounded-xl border border-emerald-900/10 bg-white shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
      {/* Table toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/10 px-4 py-3 blue:border-blue-100 dark:border-emerald-800/45">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            {sortedResponses.length === 0
              ? '0 rows'
              : `${startIdx + 1}–${Math.min(
                  startIdx + pageSize,
                  sortedResponses.length
                )} of ${sortedResponses.length} students`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColumnMenu((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>Columns</span>
            </button>

            {showColumnMenu && (
              <div className="absolute right-0 z-30 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
                  Toggle Visible Columns
                </div>
                {ALL_COLUMNS.map((col) => (
                  <label
                    key={col.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns.has(col.id)}
                      onChange={() => toggleColumn(col.id)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 blue:border-blue-100 blue:bg-blue-50/70 blue:text-blue-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <th className="w-9 px-3 py-2.5" aria-label="Expand row" />
              {visibleColumns.has('name') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Name</span>
                    {renderSortIcon('name')}
                  </button>
                </th>
              )}
              {visibleColumns.has('interest') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('interest')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Interest</span>
                    {renderSortIcon('interest')}
                  </button>
                </th>
              )}
              {visibleColumns.has('jan19_20') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('jan19_20')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Jan 19–20</span>
                    {renderSortIcon('jan19_20')}
                  </button>
                </th>
              )}
              {visibleColumns.has('jan21_22') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('jan21_22')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Jan 21–22</span>
                    {renderSortIcon('jan21_22')}
                  </button>
                </th>
              )}
              {visibleColumns.has('jan23_24') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('jan23_24')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Jan 23–24</span>
                    {renderSortIcon('jan23_24')}
                  </button>
                </th>
              )}
              {visibleColumns.has('day2') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('day2')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Day 2</span>
                    {renderSortIcon('day2')}
                  </button>
                </th>
              )}
              {visibleColumns.has('transport') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('transport')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Transport</span>
                    {renderSortIcon('transport')}
                  </button>
                </th>
              )}
              {visibleColumns.has('accommodation') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  Accommodation
                </th>
              )}
              {visibleColumns.has('places') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  Mandatory Places
                </th>
              )}
              {visibleColumns.has('suggestions') && (
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                  Suggestions
                </th>
              )}
              <th className="px-3 py-2.5 text-right font-medium whitespace-nowrap">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {pageItems.map((student) => {
              const isExpanded = expandedRows.has(student.id);
              const hasSuggestion = student.suggestion.trim().length > 0;
              const suggestionPreview = hasSuggestion
                ? student.suggestion.slice(0, 48) +
                  (student.suggestion.length > 48 ? '...' : '')
                : '—';

              return (
                <React.Fragment key={student.id}>
                  <tr className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleRowExpand(student.id)}
                        aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                        aria-expanded={isExpanded}
                        className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>

                    {visibleColumns.has('name') && (
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap dark:text-slate-100">
                        {student.name}
                      </td>
                    )}
                    {visibleColumns.has('interest') && (
                      <td
                        className={`px-3 py-2.5 font-semibold whitespace-nowrap ${interestColor(
                          student.interest
                        )}`}
                      >
                        {student.interest === 'Maybe' ? 'May be' : student.interest}
                      </td>
                    )}
                    {visibleColumns.has('jan19_20') && (
                      <td
                        className={`px-3 py-2.5 font-medium whitespace-nowrap ${availColor(
                          student.dates.jan19_20
                        )}`}
                      >
                        {student.dates.jan19_20}
                      </td>
                    )}
                    {visibleColumns.has('jan21_22') && (
                      <td
                        className={`px-3 py-2.5 font-medium whitespace-nowrap ${availColor(
                          student.dates.jan21_22
                        )}`}
                      >
                        {student.dates.jan21_22}
                      </td>
                    )}
                    {visibleColumns.has('jan23_24') && (
                      <td
                        className={`px-3 py-2.5 font-medium whitespace-nowrap ${availColor(
                          student.dates.jan23_24
                        )}`}
                      >
                        {student.dates.jan23_24}
                      </td>
                    )}
                    {visibleColumns.has('day2') && (
                      <td className="px-3 py-2.5 text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {student.day2}
                      </td>
                    )}
                    {visibleColumns.has('transport') && (
                      <td className="px-3 py-2.5 text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {student.transport}
                      </td>
                    )}
                    {visibleColumns.has('accommodation') && (
                      <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-700 dark:text-slate-300">
                        {student.accommodation.length > 0
                          ? student.accommodation.join(', ')
                          : '—'}
                      </td>
                    )}
                    {visibleColumns.has('places') && (
                      <td className="max-w-[200px] truncate px-3 py-2.5 text-slate-700 dark:text-slate-300">
                        {student.destinations.length > 0
                          ? `${student.destinations.length} places (${student.destinations
                              .slice(0, 2)
                              .join(', ')}${
                              student.destinations.length > 2 ? '...' : ''
                            })`
                          : '—'}
                      </td>
                    )}
                    {visibleColumns.has('suggestions') && (
                      <td className="max-w-[210px] px-3 py-2.5">
                        {hasSuggestion ? (
                          <button
                            type="button"
                            onClick={() => onViewDetail(student)}
                            className="max-w-full truncate text-left font-medium text-emerald-700 hover:underline blue:text-blue-600 dark:text-emerald-400"
                            title="Click to read complete suggestion"
                          >
                            {suggestionPreview}
                          </button>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewDetail(student)}
                        className="rounded-md px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        View
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-slate-50/60 dark:bg-slate-950/50">
                      <td colSpan={visibleCount} className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              All Mandatory Places ({student.destinations.length})
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                              {student.destinations.length > 0
                                ? student.destinations.join(', ')
                                : 'None selected'}
                            </p>
                            {student.destinationComment && (
                              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                                Note: {student.destinationComment}
                              </p>
                            )}
                          </div>
                          <div>
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Complete Suggestion
                            </div>
                            <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                              {hasSuggestion
                                ? student.suggestion
                                : 'No written suggestion submitted.'}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs dark:border-slate-800">
          <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
