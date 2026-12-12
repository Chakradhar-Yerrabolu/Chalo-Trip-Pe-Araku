import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard data">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border border-emerald-900/10 bg-white p-5 blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]"
          >
            <div className="h-3 w-24 rounded bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-900/50" />
            <div className="mt-4 h-7 w-20 rounded bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-900/50" />
            <div className="mt-3 h-3 w-36 rounded bg-emerald-50 blue:bg-yellow-100/70 dark:bg-emerald-950/60" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-xl border border-emerald-900/10 bg-white p-5 blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#0e1e1a]"
          >
            <div className="h-4 w-40 rounded bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-900/50" />
            <div className="mt-2 h-3 w-56 rounded bg-emerald-50 blue:bg-emerald-100/70 dark:bg-emerald-950/60" />
            <div className="mt-6 h-52 rounded-lg bg-emerald-50/70 blue:bg-blue-50/70 dark:bg-emerald-950/40" />
          </div>
        ))}
      </div>
    </div>
  );
};
