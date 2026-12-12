import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search, Users, X } from 'lucide-react';
import { StudentResponse } from '../types/dashboard';

export interface ChartDrilldownSelection {
  title: string;
  subtitle: string;
  students: StudentResponse[];
}

interface ChartStudentsModalProps {
  selection: ChartDrilldownSelection | null;
  onClose: () => void;
  onSelectStudent: (student: StudentResponse) => void;
}

export const ChartStudentsModal: React.FC<ChartStudentsModalProps> = ({
  selection,
  onClose,
  onSelectStudent,
}) => {
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSearch('');
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selection, onClose]);

  const filteredStudents = useMemo(() => {
    if (!selection) return [];
    const q = search.trim().toLowerCase();
    if (!q) return selection.students;
    return selection.students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.day2.toLowerCase().includes(q) ||
        s.transport.toLowerCase().includes(q)
    );
  }, [selection, search]);

  if (!selection) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-emerald-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 blue:bg-blue-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chart-drilldown-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col rounded-t-2xl border border-emerald-900/15 bg-white shadow-xl sm:rounded-2xl blue:border-blue-200 dark:border-emerald-800/60 dark:bg-[#0e1e1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-emerald-900/10 p-5 blue:border-blue-100 dark:border-emerald-800/45">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 blue:bg-blue-50 blue:text-blue-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="chart-drilldown-title"
                className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50"
              >
                {selection.title}
              </h2>
              <p className="mt-0.5 text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                {selection.subtitle} · {selection.students.length} student
                {selection.students.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student list"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-950 blue:text-blue-700/70 blue:hover:bg-blue-50 blue:hover:text-blue-950 dark:text-emerald-300/60 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {selection.students.length > 5 && (
          <div className="border-b border-emerald-900/10 px-5 py-3 blue:border-blue-100 dark:border-emerald-800/45">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-700/50 blue:text-blue-600/60" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter these students by name..."
                className="h-9 w-full rounded-lg border border-emerald-900/15 bg-[#f6fbf8] pl-8 pr-3 text-xs text-emerald-950 placeholder:text-emerald-700/45 focus:border-emerald-600 focus:bg-white focus:outline-none blue:border-blue-200 blue:bg-blue-50/50 blue:text-slate-900 blue:focus:border-blue-600 dark:border-emerald-800/55 dark:bg-[#071310] dark:text-emerald-100"
              />
            </div>
          </div>
        )}

        <div className="flex-1 divide-y divide-emerald-900/10 overflow-y-auto px-5 py-2 blue:divide-blue-100 dark:divide-emerald-800/40">
          {filteredStudents.length === 0 ? (
            <p className="py-8 text-center text-xs text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
              No students match your filter.
            </p>
          ) : (
            filteredStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectStudent(student);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-emerald-50/75 blue:hover:bg-blue-50/75 dark:hover:bg-emerald-900/35"
              >
                <div className="min-w-0">
                  <span className="block truncate text-sm font-medium text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                    {student.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                    Interest: {student.interest === 'Maybe' ? 'May be' : student.interest} · Day 2:{' '}
                    {student.day2} · {student.transport}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 blue:border-blue-200 blue:text-blue-700 dark:border-emerald-800/55 dark:text-emerald-400">
                  <span>Full details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
