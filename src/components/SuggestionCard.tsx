import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { StudentResponse } from '../types/dashboard';

interface SuggestionCardProps {
  student: StudentResponse;
  onViewStudent: (student: StudentResponse) => void;
}

const PREVIEW_THRESHOLD = 220;

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  student,
  onViewStudent,
}) => {
  const [expanded, setExpanded] = useState(false);
  const text = student.suggestion;
  const isLong = text.length > PREVIEW_THRESHOLD;
  const displayText =
    isLong && !expanded ? text.slice(0, PREVIEW_THRESHOLD).trimEnd() + '...' : text;

  const interestLabel =
    student.interest === 'Maybe' ? 'May be interested' : `${student.interest} interested`;

  return (
    <article className="araku-card-hover flex flex-col justify-between rounded-xl border border-emerald-900/10 bg-white p-5 shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
              {student.name}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
              <span>{student.suggestionCategory ?? 'General suggestions'}</span>
              <span aria-hidden="true">·</span>
              <span>{interestLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Day 2: {student.day2}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewStudent(student)}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 whitespace-nowrap shrink-0 blue:border-blue-200 blue:text-blue-800 blue:hover:bg-blue-50 dark:border-emerald-800/55 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
          >
            <span>Full Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <blockquote className="mt-3.5 whitespace-pre-wrap text-sm leading-relaxed text-emerald-950/90 blue:text-slate-800 dark:text-emerald-100/90">
          {displayText}
        </blockquote>
      </div>

      {isLong && (
        <div className="mt-3 pt-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <span>{expanded ? 'Show less' : 'Read more'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      )}
    </article>
  );
};
