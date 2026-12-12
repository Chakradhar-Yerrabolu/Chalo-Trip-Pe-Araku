import React from 'react';
import { AppTheme } from '../types/dashboard';

interface TooltipPayloadItem {
  name?: string | number;
  value?: string | number;
  color?: string;
  fill?: string;
  payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  theme: AppTheme;
  valueSuffix?: string;
  formatValue?: (val: string | number | undefined, item: TooltipPayloadItem) => string;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  theme,
  valueSuffix = '',
  formatValue,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const containerClass =
    theme === 'dark'
      ? 'border-emerald-700/70 bg-[#0d221c]/95 text-emerald-50 shadow-xl'
      : theme === 'blue'
      ? 'border-blue-200 bg-white/98 text-slate-900 shadow-lg'
      : 'border-emerald-200 bg-white/98 text-emerald-950 shadow-lg';

  const headerClass =
    theme === 'dark'
      ? 'text-emerald-200 border-emerald-800/60'
      : theme === 'blue'
      ? 'text-blue-950 border-blue-100'
      : 'text-emerald-950 border-emerald-100';

  const nameClass =
    theme === 'dark'
      ? 'text-emerald-200/85'
      : theme === 'blue'
      ? 'text-slate-600'
      : 'text-emerald-800/80';

  const valClass =
    theme === 'dark'
      ? 'text-emerald-50'
      : theme === 'blue'
      ? 'text-blue-800'
      : 'text-emerald-900';

  const displayLabel = label ?? payload[0]?.name ?? '';

  return (
    <div
      className={`pointer-events-none min-w-[140px] rounded-xl border px-3 py-2 text-xs backdrop-blur-sm ${containerClass}`}
    >
      {displayLabel !== '' && (
        <div className={`mb-1 border-b pb-1 font-bold ${headerClass}`}>
          {String(displayLabel)}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const dotColor =
            entry.color ||
            (entry.payload?.color as string | undefined) ||
            (entry.payload?.fill as string | undefined) ||
            (theme === 'blue' ? '#2563EB' : '#059669');
          const formatted = formatValue
            ? formatValue(entry.value, entry)
            : `${entry.value ?? 0}${valueSuffix}`;
          return (
            <div
              key={`${String(entry.name)}-${idx}`}
              className="flex items-center justify-between gap-3"
            >
              <span className={`inline-flex items-center gap-1.5 ${nameClass}`}>
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
                <span>{String(entry.name ?? '')}</span>
              </span>
              <span className={`araku-num font-bold ${valClass}`}>{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
