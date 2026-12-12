import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle: string;
  percentage?: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'success' | 'warning' | 'accent';
  onClick?: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  percentage,
  icon: Icon,
  tone = 'neutral',
  onClick,
}) => {
  const cardToneClasses = {
    neutral:
      'border-emerald-900/12 bg-white hover:border-emerald-400/70 blue:border-blue-200 blue:bg-white blue:hover:border-blue-500 dark:border-emerald-800/45 dark:bg-[#0e1e1a] dark:hover:border-emerald-500/50',
    success:
      'border-emerald-300/80 bg-gradient-to-br from-white via-emerald-50/50 to-emerald-100/50 hover:border-emerald-500 blue:border-emerald-300 blue:from-white blue:via-emerald-50/80 blue:to-emerald-100/70 blue:hover:border-emerald-500 dark:border-emerald-700/50 dark:from-[#0e1e1a] dark:via-[#0b1b17] dark:to-[#102922] dark:hover:border-emerald-500',
    warning:
      'border-amber-300/80 bg-gradient-to-br from-white via-amber-50/40 to-amber-100/40 hover:border-amber-500 blue:border-yellow-300 blue:from-white blue:via-yellow-50/90 blue:to-amber-100/60 blue:hover:border-amber-500 dark:border-amber-800/50 dark:from-[#0e1e1a] dark:via-[#141a15] dark:to-[#221d0f] dark:hover:border-amber-500',
    accent:
      'border-teal-300/80 bg-gradient-to-br from-white via-teal-50/45 to-emerald-100/50 hover:border-teal-500 blue:border-blue-300 blue:from-white blue:via-blue-50/80 blue:to-sky-100/70 blue:hover:border-blue-600 dark:border-teal-800/50 dark:from-[#0e1e1a] dark:via-[#0b1b19] dark:to-[#0f2624] dark:hover:border-teal-400',
  }[tone];

  const iconToneClasses = {
    neutral:
      'bg-emerald-100 text-emerald-800 blue:bg-blue-100 blue:text-blue-700 dark:bg-emerald-900/60 dark:text-emerald-200',
    success: 'bg-emerald-600 text-white shadow-xs',
    warning: 'bg-amber-500 text-white shadow-xs',
    accent: 'bg-teal-600 text-white shadow-xs blue:bg-blue-600',
  }[tone];

  const pctToneClasses = {
    neutral:
      'bg-emerald-100/80 text-emerald-800 blue:bg-blue-100 blue:text-blue-800 dark:bg-emerald-900/60 dark:text-emerald-200',
    success:
      'bg-emerald-600/12 text-emerald-800 blue:bg-emerald-100 blue:text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    warning:
      'bg-amber-500/15 text-amber-800 blue:bg-yellow-200/80 blue:text-amber-950 dark:bg-amber-500/20 dark:text-amber-300',
    accent:
      'bg-teal-500/15 text-teal-800 blue:bg-blue-100 blue:text-blue-800 dark:bg-teal-500/20 dark:text-teal-300',
  }[tone];

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-emerald-900/75 blue:text-slate-600 dark:text-emerald-200/80">
          {title}
        </span>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${iconToneClasses}`}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2.5">
        <span className="araku-num text-2xl sm:text-[26px] font-extrabold text-emerald-950 blue:text-slate-900 dark:text-emerald-50">
          {value}
        </span>
        {percentage && (
          <span
            className={`araku-num rounded-md px-2 py-0.5 text-xs font-bold ${pctToneClasses}`}
          >
            {percentage}
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs text-emerald-800/70 blue:text-slate-600 dark:text-emerald-300/70">
        {subtitle}
      </p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group araku-card-hover flex w-full flex-col justify-between rounded-xl border p-5 text-left ${cardToneClasses}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`group araku-card-hover flex flex-col justify-between rounded-xl border p-5 ${cardToneClasses}`}
    >
      {content}
    </div>
  );
};
