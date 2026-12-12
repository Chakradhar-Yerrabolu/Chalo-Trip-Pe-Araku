import React, { useState } from 'react';
import { LayoutGrid, Table2, Users } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ResponseTable } from '../components/ResponseTable';
import { StudentCard } from '../components/StudentCard';
import { StudentResponse } from '../types/dashboard';

interface StudentResponsesProps {
  responses: StudentResponse[];
  totalAllCount: number;
  isFiltered: boolean;
  onResetFilters: () => void;
  onSelectStudent: (student: StudentResponse) => void;
}

type ViewMode = 'cards' | 'table';

export const StudentResponses: React.FC<StudentResponsesProps> = ({
  responses,
  totalAllCount,
  isFiltered,
  onResetFilters,
  onSelectStudent,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  if (responses.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No student responses match your filters"
        description="Adjust or reset your global filters to view individual student survey submissions."
        actionLabel={isFiltered ? 'Reset All Filters' : undefined}
        onAction={isFiltered ? onResetFilters : undefined}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="araku-card-hover flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/10 bg-white px-4 py-3 shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
        <div>
          <h2 className="text-sm font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
            Student Response Directory
          </h2>
          <p className="text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
            Showing <span className="font-mono tabular-nums">{responses.length}</span> of{' '}
            <span className="font-mono tabular-nums">{totalAllCount}</span> student records
          </p>
        </div>

        <div
          className="inline-flex items-center rounded-lg bg-[#eef6f1] p-1 blue:bg-blue-50 dark:bg-[#071310]"
          role="group"
          aria-label="Response directory view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
              viewMode === 'cards'
                ? 'bg-emerald-600 text-white shadow-sm blue:bg-blue-600'
                : 'text-emerald-900/75 hover:text-emerald-950 blue:text-blue-800 blue:hover:text-blue-950 dark:text-emerald-200/75 dark:hover:text-emerald-50'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Card View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-emerald-600 text-white shadow-sm blue:bg-blue-600'
                : 'text-emerald-900/75 hover:text-emerald-950 blue:text-blue-800 blue:hover:text-blue-950 dark:text-emerald-200/75 dark:hover:text-emerald-50'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Table View</span>
          </button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {responses.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onViewDetail={onSelectStudent}
            />
          ))}
        </div>
      ) : (
        <ResponseTable
          responses={responses}
          onViewDetail={onSelectStudent}
        />
      )}
    </div>
  );
};
