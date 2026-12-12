import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AvailabilityStatus, InterestStatus, StudentResponse } from '../types/dashboard';

interface StudentDetailProps {
  student: StudentResponse | null;
  onClose: () => void;
}

function getInterestClass(interest: InterestStatus): string {
  if (interest === 'Yes') return 'text-emerald-700 dark:text-emerald-400';
  if (interest === 'Maybe') return 'text-amber-700 dark:text-amber-300';
  if (interest === 'No') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-500 dark:text-slate-400';
}

function getAvailabilityClass(status: AvailabilityStatus): string {
  if (status === 'Available') return 'text-emerald-700 dark:text-emerald-400';
  if (status === 'Not Available') return 'text-rose-700 dark:text-slate-400';
  return 'text-slate-500 dark:text-slate-400';
}

export const StudentDetail: React.FC<StudentDetailProps> = ({ student, onClose }) => {
  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [student, onClose]);

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-[2px] blue:bg-blue-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-detail-name"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-emerald-900/15 bg-white p-6 shadow-xl blue:border-blue-200 dark:border-emerald-800/60 dark:bg-[#0e1e1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-emerald-900/10 pb-4 blue:border-blue-100 dark:border-emerald-800/45">
          <div>
            <h2
              id="student-detail-name"
              className="text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              {student.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="araku-num-chip text-[11px]">Response #{student.rowNumber}</span>
              <span aria-hidden="true">·</span>
              <span>
                Interest:{' '}
                <strong className={`font-semibold ${getInterestClass(student.interest)}`}>
                  {student.interest === 'Maybe' ? 'May be' : student.interest}
                </strong>
              </span>
              {student.suggestionCategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{student.suggestionCategory}</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          {/* Date Availability */}
          <div>
            <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Date Availability
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Jan 19 – 20
                </span>
                <span
                  className={`mt-0.5 block text-xs font-semibold ${getAvailabilityClass(
                    student.dates.jan19_20
                  )}`}
                >
                  {student.dates.jan19_20}
                </span>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Jan 21 – 22
                </span>
                <span
                  className={`mt-0.5 block text-xs font-semibold ${getAvailabilityClass(
                    student.dates.jan21_22
                  )}`}
                >
                  {student.dates.jan21_22}
                </span>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Jan 23 – 24
                </span>
                <span
                  className={`mt-0.5 block text-xs font-semibold ${getAvailabilityClass(
                    student.dates.jan23_24
                  )}`}
                >
                  {student.dates.jan23_24}
                </span>
              </div>
            </div>
          </div>

          {/* Preferences Grid */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Day 2 Option
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                {student.day2}
              </p>
              {student.day2Raw && student.day2Raw !== student.day2 && (
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Original: {student.day2Raw}
                </p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Preferred Transport
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                {student.transport}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Accommodation
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                {student.accommodation.length > 0
                  ? student.accommodation.join(', ')
                  : 'Not specified'}
              </p>
            </div>
          </div>

          {/* Mandatory Visit Places */}
          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mandatory Visit Places ({student.destinations.length} selected)
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {student.destinations.length > 0
                ? student.destinations.join(', ')
                : 'No destinations selected'}
            </p>
            {student.destinationComment && (
              <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Additional Note in Destination Field
                </span>
                <p className="mt-1 whitespace-pre-wrap">{student.destinationComment}</p>
              </div>
            )}
          </div>

          {/* Complete Written Suggestion */}
          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Written Suggestion (Write here)
            </h3>
            {student.suggestion.trim().length > 0 ? (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {student.suggestion}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                This student did not leave a written suggestion.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 blue:border-blue-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 blue:bg-blue-600 blue:hover:bg-blue-700 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
