import React from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  action,
  children,
  className = '',
}) => {
  return (
    <section
      className={`araku-card-hover flex flex-col rounded-xl border border-emerald-900/12 bg-white p-5 hover:border-emerald-400/70 blue:border-blue-200 blue:bg-white blue:hover:border-blue-500/70 dark:border-emerald-800/45 dark:bg-[#0e1e1a] dark:hover:border-emerald-500/50 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-emerald-800/70 blue:text-slate-600 dark:text-emerald-300/70">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  );
};
