import React from 'react';
import { LucideIcon, SearchX } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = SearchX,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-900/10 bg-white px-6 py-12 text-center shadow-xs blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 blue:bg-blue-50 blue:text-blue-600 dark:bg-emerald-950/60 dark:text-emerald-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-sm blue:bg-blue-600 blue:hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
