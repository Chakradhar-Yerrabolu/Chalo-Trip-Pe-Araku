import React from 'react';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';
import { AvailabilityStatus, InterestStatus, StudentResponse } from '../types/dashboard';

interface StudentCardProps {
  student: StudentResponse;
  onViewDetail: (student: StudentResponse) => void;
}

function getInterestStyle(interest: InterestStatus): string {
  if (interest === 'Yes') return 'text-emerald-700 dark:text-emerald-400';
  if (interest === 'Maybe') return 'text-amber-700 dark:text-amber-300';
  if (interest === 'No') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-500 dark:text-slate-400';
}

function getAvailabilityStyle(status: AvailabilityStatus): string {
  if (status === 'Available') return 'text-emerald-700 dark:text-emerald-400';
  if (status === 'Not Available') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-500 dark:text-slate-400';
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onViewDetail }) => {
  const previewPlaces = student.destinations.slice(0, 4);
  const remainingPlaces = student.destinations.length - previewPlaces.length;
  const hasSuggestion = student.suggestion.trim().length > 0;

  return (
    <article className="araku-card-hover flex flex-col justify-between rounded-xl border border-emerald-900/10 bg-white p-5 shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
              {student.name}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
              <span className="araku-num-chip text-[11px]">#{student.rowNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Interested:</span>
              <span className={`font-semibold ${getInterestStyle(student.interest)}`}>
                {student.interest === 'Maybe' ? 'May be' : student.interest}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Date Availability
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2 text-xs">
            <div>
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Jan 19–20
              </span>
              <span className={`font-medium ${getAvailabilityStyle(student.dates.jan19_20)}`}>
                {student.dates.jan19_20}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Jan 21–22
              </span>
              <span className={`font-medium ${getAvailabilityStyle(student.dates.jan21_22)}`}>
                {student.dates.jan21_22}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Jan 23–24
              </span>
              <span className={`font-medium ${getAvailabilityStyle(student.dates.jan23_24)}`}>
                {student.dates.jan23_24}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800/80">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Mandatory Places ({student.destinations.length})
            </span>
            <p className="mt-0.5 text-slate-700 dark:text-slate-300">
              {previewPlaces.length > 0 ? (
                <>
                  {previewPlaces.join(', ')}
                  {remainingPlaces > 0 && (
                    <span className="text-slate-400 dark:text-slate-500">
                      {' '}
                      +{remainingPlaces} more
                    </span>
                  )}
                </>
              ) : (
                <span className="text-slate-400">None selected</span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Day 2
              </span>
              <span className="text-slate-800 dark:text-slate-200">{student.day2}</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Transport
              </span>
              <span className="text-slate-800 dark:text-slate-200">
                {student.transport}
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Accommodation
            </span>
            <span className="text-slate-800 dark:text-slate-200">
              {student.accommodation.length > 0
                ? student.accommodation.join(', ')
                : 'Not specified'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 blue:border-blue-100 dark:border-slate-800/80">
        {hasSuggestion ? (
          <button
            type="button"
            onClick={() => onViewDetail(student)}
            className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <MessageSquareText className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Read suggestion...</span>
          </button>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            No written suggestion
          </span>
        )}

        <button
          type="button"
          onClick={() => onViewDetail(student)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 blue:border-blue-200 blue:text-blue-800 blue:hover:bg-blue-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>View Full Response</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};
