import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Check, X as XIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { ChartDrilldownSelection } from '../components/ChartStudentsModal';
import { ChartTooltip } from '../components/ChartTooltip';
import { EmptyState } from '../components/EmptyState';
import { AppTheme, DashboardAnalytics, StudentResponse } from '../types/dashboard';

interface DateAvailabilityProps {
  analytics: DashboardAnalytics;
  responses: StudentResponse[];
  theme: AppTheme;
  onSelectStudent: (student: StudentResponse) => void;
  onInspectStudents: (sel: ChartDrilldownSelection) => void;
}

type LocalDateFilter =
  | 'all'
  | 'jan19_20'
  | 'jan21_22'
  | 'jan23_24'
  | 'all3'
  | 'two'
  | 'one'
  | 'none';

export const DateAvailability: React.FC<DateAvailabilityProps> = ({
  analytics,
  responses,
  theme,
  onSelectStudent,
  onInspectStudents,
}) => {
  const [dateFilter, setDateFilter] = useState<LocalDateFilter>('all');
  const isDark = theme === 'dark';
  const isBlue = theme === 'blue';

  const tickColor = isDark ? '#a7f3d0' : isBlue ? '#1e3a8a' : '#065f46';
  const gridStroke = isDark ? '#064e3b' : isBlue ? '#bfdbfe' : '#a7f3d0';
  const primaryBarColor = isBlue ? '#2563EB' : '#059669';
  const availLabelColor = isDark ? '#6ee7b7' : isBlue ? '#1d4ed8' : '#047857';
  const unavailBarColor = isDark ? '#64748B' : isBlue ? '#F59E0B' : '#E11D48';
  const unavailLabelColor = isDark ? '#cbd5e1' : isBlue ? '#b45309' : '#be123c';

  const filteredByLocalDate = useMemo(() => {
    return responses.filter((r) => {
      const availCount = [
        r.dates.jan19_20,
        r.dates.jan21_22,
        r.dates.jan23_24,
      ].filter((s) => s === 'Available').length;

      if (dateFilter === 'jan19_20') return r.dates.jan19_20 === 'Available';
      if (dateFilter === 'jan21_22') return r.dates.jan21_22 === 'Available';
      if (dateFilter === 'jan23_24') return r.dates.jan23_24 === 'Available';
      if (dateFilter === 'all3') return availCount === 3;
      if (dateFilter === 'two') return availCount === 2;
      if (dateFilter === 'one') return availCount === 1;
      if (dateFilter === 'none') return availCount === 0;
      return true;
    });
  }, [responses, dateFilter]);

  if (analytics.totalResponses === 0) {
    return (
      <EmptyState
        title="No date availability data"
        description="Adjust your global filters to inspect student date availability."
      />
    );
  }

  const mostAvailable = analytics.dates.mostAvailableDate;
  const chartData = analytics.dates.metrics.map((m) => ({
    key: m.key,
    name: m.shortLabel,
    Available: m.available,
    'Not Available': m.notAvailable,
  }));

  const radialColors = isDark
    ? ['#38BDF8', '#FBBF24', '#34D399']
    : isBlue
      ? ['#2563EB', '#EAB308', '#16A34A']
      : ['#0284C7', '#D97706', '#059669'];

  const radialData = analytics.dates.metrics.map((m, idx) => ({
    key: m.key,
    name: m.shortLabel,
    value: m.availabilityPercentage,
    available: m.available,
    fill: radialColors[idx % 3],
  }));

  const openDateDrilldown = (
    dateKey: 'jan19_20' | 'jan21_22' | 'jan23_24',
    label: string,
    targetStatus: 'Available' | 'Not Available'
  ) => {
    const students = responses.filter((r) => r.dates[dateKey] === targetStatus);
    onInspectStudents({
      title: `${label}: ${targetStatus}`,
      subtitle: 'Students matching this date window status',
      students,
    });
  };

  const openBucketDrilldown = (
    bucketId: 'all3' | 'two' | 'one' | 'none',
    label: string
  ) => {
    const students = responses.filter((r) => {
      const cnt = [
        r.dates.jan19_20,
        r.dates.jan21_22,
        r.dates.jan23_24,
      ].filter((s) => s === 'Available').length;
      if (bucketId === 'all3') return cnt === 3;
      if (bucketId === 'two') return cnt === 2;
      if (bucketId === 'one') return cnt === 1;
      return cnt === 0;
    });
    onInspectStudents({
      title: `Date Compatibility: ${label}`,
      subtitle: 'Students in this availability flexibility tier',
      students,
    });
  };

  const filterButtons: Array<{ id: LocalDateFilter; label: string }> = [
    { id: 'all', label: 'All Students' },
    { id: 'jan19_20', label: 'Jan 19–20 Available' },
    { id: 'jan21_22', label: 'Jan 21–22 Available' },
    { id: 'jan23_24', label: 'Jan 23–24 Available' },
    { id: 'all3', label: 'All 3 Windows' },
    { id: 'two', label: 'Exactly 2 Windows' },
    { id: 'one', label: 'Exactly 1 Window' },
    { id: 'none', label: 'Unavailable All 3' },
  ];

  return (
    <div className="space-y-6">
      {/* Three independent date window cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {analytics.dates.metrics.map((metric) => {
          const isHighest = mostAvailable?.key === metric.key;
          return (
            <button
              key={metric.key}
              type="button"
              onClick={() =>
                openDateDrilldown(metric.key, metric.shortLabel, 'Available')
              }
              className={`araku-card-hover rounded-xl border p-5 text-left transition-all ${
                isHighest
                  ? 'border-emerald-300 bg-gradient-to-br from-white via-emerald-50/60 to-emerald-100/70 blue:border-blue-300 blue:from-white blue:via-blue-50/70 blue:to-yellow-50/60 dark:border-emerald-700 dark:from-[#0e1e1a] dark:via-[#0b1b17] dark:to-[#102922]'
                  : 'border-emerald-900/10 bg-white hover:border-emerald-400 blue:border-blue-200 blue:bg-white blue:hover:border-blue-400 dark:border-emerald-800/50 dark:bg-[#0e1e1a]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                    Proposed Window
                  </span>
                  <h2 className="mt-0.5 text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                    {metric.label}
                  </h2>
                </div>
                {isHighest && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 blue:text-blue-700 dark:text-emerald-400">
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    <span>Highest availability</span>
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-2.5 araku-num">
                <span className="text-2xl font-extrabold text-emerald-950 blue:text-slate-900 dark:text-emerald-50">
                  {metric.availabilityPercentage}%
                </span>
                <span className="araku-num-chip text-[11px]">
                  {metric.available} avail
                </span>
                <span className="text-xs text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                  · {metric.notAvailable} no
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-950">
                <div
                  className="h-full rounded-full bg-emerald-600 blue:bg-blue-600"
                  style={{ width: `${metric.availabilityPercentage}%` }}
                />
              </div>

              <p className="mt-2.5 text-[11px] text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                Click card to view {metric.available} available student names
              </p>
            </button>
          );
        })}
      </div>

      {/* Grouped Bar Chart + Radial Availability Gauge */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Availability Comparison Across Windows"
          subtitle="Student counts labeled above every bar · click to view names"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={gridStroke}
                  className="dark:opacity-35"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: tickColor }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltip theme={theme} valueSuffix=" students" />}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="Available"
                  fill={primaryBarColor}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={48}
                  cursor="pointer"
                  onClick={(_entry, index) => {
                    const row = chartData[index];
                    if (row) {
                      openDateDrilldown(row.key, row.name, 'Available');
                    }
                  }}
                >
                  <LabelList
                    dataKey="Available"
                    position="top"
                    style={{ fontSize: 11, fontWeight: 700, fill: availLabelColor }}
                  />
                </Bar>
                <Bar
                  dataKey="Not Available"
                  fill={unavailBarColor}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={48}
                  cursor="pointer"
                  onClick={(_entry, index) => {
                    const row = chartData[index];
                    if (row) {
                      openDateDrilldown(row.key, row.name, 'Not Available');
                    }
                  }}
                >
                  <LabelList
                    dataKey="Not Available"
                    position="top"
                    style={{ fontSize: 11, fontWeight: 700, fill: unavailLabelColor }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Date Availability Radial Comparison"
          subtitle="Percentage & exact student count per window (click ring or row)"
        >
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
            <div className="h-64 sm:col-span-3">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="28%"
                  outerRadius="95%"
                  data={radialData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar
                    background={{ fill: isDark ? '#122e26' : isBlue ? '#eff6ff' : '#ecfdf5' }}
                    dataKey="value"
                    cornerRadius={6}
                    cursor="pointer"
                    onClick={(_entry, index) => {
                      const item = radialData[index];
                      if (item) {
                        openDateDrilldown(item.key, item.name, 'Available');
                      }
                    }}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val, item) => {
                          const avail = (item?.payload?.available as number | undefined) ?? 0;
                          return `${val ?? 0}% (${avail} students)`;
                        }}
                      />
                    }
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 sm:col-span-2">
              {radialData.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => openDateDrilldown(r.key, r.name, 'Available')}
                  className="flex w-full items-center justify-between rounded-lg border border-emerald-900/10 bg-[#f6fbf8] px-3 py-2 text-xs transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-100 blue:bg-blue-50/50 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600"
                >
                  <span className="flex items-center gap-2 font-medium text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: r.fill }}
                    />
                    {r.name}
                  </span>
                  <span className="font-mono font-semibold text-emerald-950 tabular-nums blue:text-blue-900 dark:text-emerald-100">
                    {r.available} ({r.value}%)
                  </span>
                </button>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Compatibility Matrix + Comparison Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Date Compatibility Analysis"
          subtitle="Click any bucket to inspect student names & filter below"
        >
          <div className="space-y-3">
            {analytics.dates.compatibility.map((bucket, idx) => {
              const colors = isBlue
                ? ['#2563EB', '#0EA5E9', '#EAB308', unavailBarColor]
                : ['#059669', '#0D9488', '#D97706', unavailBarColor];
              return (
                <button
                  key={bucket.id}
                  type="button"
                  onClick={() => {
                    setDateFilter(bucket.id);
                    openBucketDrilldown(bucket.id, bucket.label);
                  }}
                  className={`w-full rounded-lg border p-3.5 text-left transition-all ${
                    dateFilter === bucket.id
                      ? 'border-emerald-500 bg-emerald-50 blue:border-blue-500 blue:bg-blue-50 dark:border-emerald-500 dark:bg-emerald-950/50'
                      : 'border-emerald-900/10 bg-[#f6fbf8] hover:border-emerald-400 hover:bg-emerald-50/70 blue:border-blue-100 blue:bg-blue-50/40 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                      {bucket.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-emerald-950 tabular-nums blue:text-blue-800 dark:text-emerald-100">
                      {bucket.count} students ({bucket.percentage}%)
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                    {bucket.description}
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-950">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${bucket.percentage}%`,
                        backgroundColor: colors[idx % colors.length],
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          title="Date Comparison Table"
          subtitle="Complete breakdown of responses for each proposed trip window"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-900/15 text-emerald-800/75 blue:border-blue-100 blue:text-slate-500 dark:border-emerald-800/50 dark:text-emerald-300/75">
                  <th className="py-2.5 pr-4 font-medium">Date Window</th>
                  <th className="px-4 py-2.5 text-right font-medium">Available</th>
                  <th className="px-4 py-2.5 text-right font-medium">Not Available</th>
                  <th className="px-4 py-2.5 text-right font-medium">Total</th>
                  <th className="pl-4 py-2.5 text-right font-medium">Availability %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/10 blue:divide-blue-100 dark:divide-emerald-800/40">
                {analytics.dates.metrics.map((m) => (
                  <tr
                    key={m.key}
                    onClick={() =>
                      openDateDrilldown(m.key, m.shortLabel, 'Available')
                    }
                    className="cursor-pointer transition-colors hover:bg-emerald-50/80 blue:hover:bg-blue-50/70 dark:hover:bg-emerald-900/30"
                  >
                    <td className="py-3 pr-4 font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                      {m.label}
                    </td>
                    <td className="px-4 py-3 text-right araku-num font-bold text-emerald-700 blue:text-blue-700 dark:text-emerald-400">
                      <span className="araku-num-chip">{m.available}</span>
                    </td>
                    <td className="px-4 py-3 text-right araku-num text-rose-700 blue:text-amber-700 dark:text-slate-400">
                      {m.notAvailable}
                    </td>
                    <td className="px-4 py-3 text-right araku-num text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                      {m.total}
                    </td>
                    <td className="pl-4 py-3 text-right araku-num font-extrabold text-emerald-950 blue:text-blue-900 dark:text-emerald-100">
                      {m.availabilityPercentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>

      {/* Interactive Student Availability Explorer */}
      <ChartCard
        title="Student Availability Explorer"
        subtitle={`Filter individual students by date availability (${filteredByLocalDate.length} shown)`}
      >
        <div className="mb-4 flex flex-wrap gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setDateFilter(btn.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                dateFilter === btn.id
                  ? 'bg-emerald-600 text-white shadow-xs blue:bg-blue-600'
                  : 'border border-emerald-900/15 bg-white text-emerald-900 hover:bg-emerald-50 blue:border-blue-200 blue:bg-white blue:text-slate-700 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/40'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-900/15 text-emerald-800/75 blue:border-blue-100 blue:text-slate-500 dark:border-emerald-800/50 dark:text-emerald-300/75">
                <th className="py-2.5 pr-4 font-medium">Student Name</th>
                <th className="px-4 py-2.5 font-medium">Interest</th>
                <th className="px-4 py-2.5 font-medium">Jan 19–20</th>
                <th className="px-4 py-2.5 font-medium">Jan 21–22</th>
                <th className="px-4 py-2.5 font-medium">Jan 23–24</th>
                <th className="pl-4 py-2.5 text-right font-medium">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/10 blue:divide-blue-100 dark:divide-emerald-800/40">
              {filteredByLocalDate.map((student) => {
                const renderStatus = (status: string) => {
                  if (status === 'Available') {
                    return (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 blue:text-blue-700 dark:text-emerald-400">
                        <Check className="h-3.5 w-3.5" />
                        <span>Available</span>
                      </span>
                    );
                  }
                  return (
                    <span className="inline-flex items-center gap-1 text-rose-700 blue:text-amber-700 dark:text-slate-400">
                      <XIcon className="h-3.5 w-3.5" />
                      <span>{status}</span>
                    </span>
                  );
                };

                return (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-emerald-50/70 blue:hover:bg-blue-50/70 dark:hover:bg-emerald-900/25"
                  >
                    <td className="py-2.5 pr-4 font-medium text-emerald-950 whitespace-nowrap blue:text-slate-900 dark:text-emerald-100">
                      {student.name}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-emerald-800 blue:text-slate-700 dark:text-emerald-200">
                      {student.interest === 'Maybe' ? 'May be' : student.interest}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {renderStatus(student.dates.jan19_20)}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {renderStatus(student.dates.jan21_22)}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {renderStatus(student.dates.jan23_24)}
                    </td>
                    <td className="pl-4 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(student)}
                        className="font-semibold text-emerald-700 hover:underline blue:text-blue-700 dark:text-emerald-400"
                      >
                        View response
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
};
