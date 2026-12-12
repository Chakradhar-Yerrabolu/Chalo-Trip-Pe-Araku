import React from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  HelpCircle,
  Images,
  Lock,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { ChartDrilldownSelection } from '../components/ChartStudentsModal';
import { ChartTooltip } from '../components/ChartTooltip';
import { EmptyState } from '../components/EmptyState';
import { KPICard } from '../components/KPICard';
import {
  AppTheme,
  DashboardAnalytics,
  PageId,
  StudentResponse,
} from '../types/dashboard';
import { PublicOverviewPayload } from '../utils/googleSheets';

interface OverviewProps {
  analytics: DashboardAnalytics | null;
  publicOverview: PublicOverviewPayload | null;
  filteredResponses: StudentResponse[];
  totalAllCount: number;
  isFiltered: boolean;
  isAdmin: boolean;
  theme: AppTheme;
  onResetFilters: () => void;
  onNavigate: (page: PageId) => void;
  onInspectStudents: (sel: ChartDrilldownSelection) => void;
  onRequireAdmin: (targetLabel: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  analytics,
  publicOverview,
  filteredResponses,
  totalAllCount,
  isFiltered,
  isAdmin,
  theme,
  onResetFilters,
  onNavigate,
  onInspectStudents,
  onRequireAdmin,
}) => {
  const isDark = theme === 'dark';
  const isBlue = theme === 'blue';

  const tickColor = isDark ? '#a7f3d0' : isBlue ? '#1e3a8a' : '#065f46';
  const gridStroke = isDark ? '#064e3b' : isBlue ? '#bfdbfe' : '#a7f3d0';
  const primaryBarColor = isBlue ? '#2563EB' : '#059669';
  const availLabelColor = isDark ? '#6ee7b7' : isBlue ? '#1d4ed8' : '#047857';
  const unavailBarColor = isDark ? '#64748B' : isBlue ? '#F59E0B' : '#E11D48';
  const unavailLabelColor = isDark ? '#cbd5e1' : isBlue ? '#b45309' : '#be123c';
  const destColors = isBlue
    ? ['#2563EB', '#0EA5E9', '#16A34A', '#EAB308', '#1D4ED8', '#0284C7']
    : ['#059669', '#0D9488', '#16A34A', '#14B8A6', '#D97706', '#0284C7'];

  const source =
    isAdmin && analytics && (analytics.totalResponses > 0 || isFiltered)
      ? analytics
      : publicOverview ?? analytics;

  if (!source || source.totalResponses === 0) {
    return (
      <EmptyState
        title="No matching student responses"
        description={
          isFiltered
            ? 'No survey submissions match your active filters. Reset filters to inspect all responses.'
            : 'Trip analytics are syncing. Please check back in a moment.'
        }
        actionLabel={isFiltered ? 'Reset All Filters' : undefined}
        onAction={isFiltered ? onResetFilters : undefined}
      />
    );
  }

  const topDestinations = source.destinations.rankings.slice(0, 6);
  const mostDate = source.dates.mostAvailableDate;

  const interestChartData = source.interest.breakdown.map((item) => ({
    rawStatus: item.label,
    name: item.label === 'Maybe' ? 'May be' : item.label,
    value: item.count,
    percentage: item.percentage,
    color:
      item.label === 'Yes'
        ? isBlue
          ? '#2563EB'
          : '#059669'
        : item.label === 'Maybe'
        ? isBlue
          ? '#EAB308'
          : '#D97706'
        : item.label === 'No'
        ? unavailBarColor
        : '#64748B',
  }));

  const dateChartData = source.dates.metrics.map((d) => ({
    key: d.key,
    name: d.shortLabel,
    Available: d.available,
    'Not Available': d.notAvailable,
  }));

  const readinessTrendData = source.dates.metrics.map((d) => {
    if (isAdmin && analytics) {
      const yesAvail = filteredResponses.filter(
        (r) => r.interest === 'Yes' && r.dates[d.key] === 'Available'
      ).length;
      const maybeAvail = filteredResponses.filter(
        (r) => r.interest === 'Maybe' && r.dates[d.key] === 'Available'
      ).length;
      return {
        key: d.key,
        name: d.shortLabel,
        'Confirmed Yes': yesAvail,
        'May be': maybeAvail,
        Total: yesAvail + maybeAvail,
      };
    }

    const pubDate = publicOverview?.dates.metrics.find((m) => m.key === d.key);
    const yesAvail = pubDate?.yesAvailable ?? 0;
    const maybeAvail = pubDate?.maybeAvailable ?? 0;
    return {
      key: d.key,
      name: d.shortLabel,
      'Confirmed Yes': yesAvail,
      'May be': maybeAvail,
      Total: yesAvail + maybeAvail,
    };
  });

  const summaryInsights =
    isAdmin && analytics
      ? analytics.insights.slice(0, 4)
      : [
          {
            id: 'pub-date',
            metricValue: mostDate ? `${mostDate.availabilityPercentage}%` : '—',
            metricLabel: mostDate ? `${mostDate.available} students available` : '',
            title: mostDate
              ? `${mostDate.shortLabel} leads student date availability`
              : 'Date availability',
            explanation: mostDate
              ? `${mostDate.available} out of ${source.totalResponses} students marked themselves Available for ${mostDate.label}.`
              : '',
          },
          {
            id: 'pub-interest',
            metricValue: `${source.interest.yesPercentage}%`,
            metricLabel: `${source.interest.yesCount} Yes · ${source.interest.maybeCount} May be`,
            title: `${source.interest.yesCount + source.interest.maybeCount} students open to joining Araku`,
            explanation: `${source.interest.yesCount} confirmed Yes and ${source.interest.maybeCount} replied May be, while ${source.interest.noCount} declined.`,
          },
          {
            id: 'pub-dest',
            metricValue: source.destinations.mostPopular
              ? `${source.destinations.mostPopular.percentage}%`
              : '—',
            metricLabel: source.destinations.mostPopular
              ? `${source.destinations.mostPopular.count} votes`
              : '',
            title: source.destinations.mostPopular
              ? `${source.destinations.mostPopular.name} is the #1 Araku stop`
              : 'Top destination',
            explanation: `Students selected an average of ${source.destinations.averagePerStudent} mandatory visit spots across Araku Valley.`,
          },
          {
            id: 'pub-transport',
            metricValue: `${source.transport.flexiblePercentage}%`,
            metricLabel: `${source.transport.flexibleCount} flexible students`,
            title: source.transport.topSpecificOption
              ? `${source.transport.topSpecificOption.label} leads specific vehicles`
              : 'Transport flexibility',
            explanation: `${source.transport.flexibleCount} students are fine with any transport mode; ${source.transport.specificCount} named a specific vehicle.`,
          },
        ];

  const openInterestDrilldown = (status: string, displayLabel: string) => {
    if (!isAdmin) return;
    const students = filteredResponses.filter((r) => r.interest === status);
    onInspectStudents({
      title: `Interest: ${displayLabel}`,
      subtitle: `${students.length} student${students.length === 1 ? '' : 's'} selected "${displayLabel}"`,
      students,
    });
  };

  const openDateDrilldown = (
    dateKey: 'jan19_20' | 'jan21_22' | 'jan23_24',
    dateLabel: string,
    targetStatus: 'Available' | 'Not Available'
  ) => {
    if (!isAdmin) return;
    const students = filteredResponses.filter(
      (r) => r.dates[dateKey] === targetStatus
    );
    onInspectStudents({
      title: `${dateLabel}: ${targetStatus}`,
      subtitle: 'Students matching this date window status',
      students,
    });
  };

  const handleLockedNav = (page: PageId, label: string) => {
    if (isAdmin) {
      onNavigate(page);
    } else {
      onRequireAdmin(label);
    }
  };

  return (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300/70 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3 text-xs text-emerald-950 blue:border-blue-200 blue:from-white blue:via-blue-50/80 blue:to-yellow-50/70 blue:text-slate-800 dark:border-emerald-800/60 dark:from-[#0e201b] dark:via-[#0b1b17] dark:to-[#0f251e] dark:text-emerald-100">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-emerald-700 blue:text-blue-600 dark:text-emerald-400" />
            <span>
              <strong>Public Dashboard View:</strong> Showing aggregate trip statistics only. Individual student choices, names, voices, and planner tabs require admin sign-in.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('places')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-50 blue:border-blue-300 blue:bg-emerald-50 blue:text-emerald-900 blue:hover:bg-emerald-100 dark:border-emerald-700 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/40 whitespace-nowrap shrink-0"
            >
              <Images className="h-3.5 w-3.5" />
              <span>Explore Places &amp; Photos</span>
            </button>
            <button
              type="button"
              onClick={() => onRequireAdmin('restricted coordinator tabs')}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-sm blue:bg-blue-600 blue:hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              Admin Sign In
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Responses"
          value={source.totalResponses}
          subtitle={
            isAdmin
              ? isFiltered
                ? `Filtered from ${totalAllCount} total submissions`
                : 'Click to view all students'
              : 'Total survey submissions'
          }
          icon={Users}
          tone="neutral"
          onClick={
            isAdmin
              ? () =>
                  onInspectStudents({
                    title: 'All Filtered Responses',
                    subtitle: 'Complete list of matching students',
                    students: filteredResponses,
                  })
              : undefined
          }
        />

        <KPICard
          title="Definitely Interested"
          value={source.interest.yesCount}
          percentage={`${source.interest.yesPercentage}%`}
          subtitle={
            isAdmin ? 'Confirmed Yes · click to view names' : 'Confirmed Yes'
          }
          icon={CheckCircle2}
          tone="success"
          onClick={isAdmin ? () => openInterestDrilldown('Yes', 'Yes') : undefined}
        />

        <KPICard
          title="Maybe Interested"
          value={source.interest.maybeCount}
          percentage={`${source.interest.maybePercentage}%`}
          subtitle={
            isAdmin ? 'Responded May be · click to view names' : 'Responded May be'
          }
          icon={HelpCircle}
          tone="warning"
          onClick={
            isAdmin ? () => openInterestDrilldown('Maybe', 'May be') : undefined
          }
        />

        <KPICard
          title="Most Available Date"
          value={mostDate ? mostDate.shortLabel : '—'}
          percentage={mostDate ? `${mostDate.availabilityPercentage}%` : undefined}
          subtitle={
            mostDate
              ? isAdmin
                ? `${mostDate.available} available · click to view names`
                : `${mostDate.available} students available`
              : 'No date data'
          }
          icon={CalendarCheck2}
          tone="accent"
          onClick={
            isAdmin && mostDate
              ? () => openDateDrilldown(mostDate.key, mostDate.shortLabel, 'Available')
              : undefined
          }
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Interest Distribution"
          subtitle={
            isAdmin
              ? 'Student counts per class · click slice or row to view names'
              : 'Exact student counts per response class'
          }
          action={
            <button
              type="button"
              onClick={() => handleLockedNav('responses', 'Student Responses')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
            >
              {!isAdmin && <Lock className="h-3 w-3" />}
              <span>View responses</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
            <div className="h-60 sm:col-span-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={interestChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="none"
                    label={({ value }) => `${value}`}
                    cursor={isAdmin ? 'pointer' : 'default'}
                    onClick={
                      isAdmin
                        ? (_entry, index) => {
                            const item = interestChartData[index];
                            if (item) {
                              openInterestDrilldown(item.rawStatus, item.name);
                            }
                          }
                        : undefined
                    }
                  >
                    {interestChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val) =>
                          isAdmin
                            ? `${val ?? 0} students (click)`
                            : `${val ?? 0} students`
                        }
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 sm:col-span-2">
              {interestChartData.map((item) =>
                isAdmin ? (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => openInterestDrilldown(item.rawStatus, item.name)}
                    className="flex w-full items-center justify-between rounded-lg border border-emerald-900/10 bg-[#f6fbf8] px-3 py-2 text-left transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-100 blue:bg-blue-50/50 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 araku-num text-xs">
                      <span className="araku-num-chip font-extrabold">
                        {item.value}
                      </span>
                      <span className="text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                        {item.percentage}%
                      </span>
                    </div>
                  </button>
                ) : (
                  <div
                    key={item.name}
                    className="flex w-full items-center justify-between rounded-lg border border-emerald-900/10 bg-[#f6fbf8] px-3 py-2 text-left blue:border-blue-100 blue:bg-blue-50/50 dark:border-emerald-800/50 dark:bg-[#071310]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 araku-num text-xs">
                      <span className="araku-num-chip font-extrabold">
                        {item.value}
                      </span>
                      <span className="text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Date Availability Comparison"
          subtitle={
            isAdmin
              ? 'Available vs Not Available student counts · click bars to inspect'
              : 'Available vs Not Available student counts per window'
          }
          action={
            <button
              type="button"
              onClick={() => handleLockedNav('dates', 'Date Availability')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
            >
              {!isAdmin && <Lock className="h-3 w-3" />}
              <span>Date details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dateChartData}
                margin={{ top: 20, right: 8, left: -16, bottom: 0 }}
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
                  maxBarSize={42}
                  cursor={isAdmin ? 'pointer' : 'default'}
                  onClick={
                    isAdmin
                      ? (_entry, index) => {
                          const row = dateChartData[index];
                          if (row) {
                            openDateDrilldown(row.key, row.name, 'Available');
                          }
                        }
                      : undefined
                  }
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
                  maxBarSize={42}
                  cursor={isAdmin ? 'pointer' : 'default'}
                  onClick={
                    isAdmin
                      ? (_entry, index) => {
                          const row = dateChartData[index];
                          if (row) {
                            openDateDrilldown(row.key, row.name, 'Not Available');
                          }
                        }
                      : undefined
                  }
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
      </div>

      {/* Secondary Row: Destinations + Trip Readiness Area/Stack */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Top Mandatory Destinations"
          subtitle={
            isAdmin
              ? 'Student counts shown per bar · click any bar to see who picked it'
              : 'Exact student vote count per Araku destination'
          }
          action={
            <button
              type="button"
              onClick={() => handleLockedNav('destinations', 'Destination Analysis')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
            >
              {!isAdmin && <Lock className="h-3 w-3" />}
              <span>All destinations</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          {topDestinations.length > 0 ? (
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topDestinations}
                  layout="vertical"
                  margin={{ top: 4, right: 56, left: 4, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke={gridStroke}
                    className="dark:opacity-35"
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={128}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val) =>
                          isAdmin
                            ? `${val ?? 0} students (click)`
                            : `${val ?? 0} students`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={22}
                    cursor={isAdmin ? 'pointer' : 'default'}
                    onClick={
                      isAdmin && analytics
                        ? (_entry, index) => {
                            const match = analytics.destinations.rankings[index];
                            if (match) {
                              onInspectStudents({
                                title: `Destination: ${match.name}`,
                                subtitle: `${match.count} students (${match.percentage}%) selected this spot`,
                                students: match.students,
                              });
                            }
                          }
                        : undefined
                    }
                  >
                    {topDestinations.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={destColors[idx % destColors.length]}
                      />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="right"
                      formatter={(v: unknown) => `${v ?? 0}`}
                      style={{ fontSize: 11, fontWeight: 700, fill: availLabelColor }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-xs text-emerald-800/70 blue:text-slate-500">
              No destinations recorded in the current selection.
            </p>
          )}
        </ChartCard>

        <ChartCard
          title="Confirmed vs May-be Student Readiness by Date"
          subtitle="Number of Yes and May-be students available in each window"
          action={
            <button
              type="button"
              onClick={() => handleLockedNav('dates', 'Date Availability')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
            >
              {!isAdmin && <Lock className="h-3 w-3" />}
              <span>Compatibility</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={readinessTrendData}
                margin={{ top: 14, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="yesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryBarColor} stopOpacity={0.38} />
                    <stop offset="95%" stopColor={primaryBarColor} stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="maybeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EAB308" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#EAB308" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="Confirmed Yes"
                  stackId="1"
                  stroke={primaryBarColor}
                  strokeWidth={2}
                  fill="url(#yesGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="May be"
                  stackId="1"
                  stroke="#EAB308"
                  strokeWidth={2}
                  fill="url(#maybeGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-emerald-900/10 pt-3 blue:border-blue-100 dark:border-emerald-800/45">
            {readinessTrendData.map((row) => (
              <div
                key={row.key}
                className="rounded-lg bg-[#f6fbf8] px-2.5 py-1.5 text-center text-[11px] blue:bg-blue-50/70 dark:bg-[#071310]"
              >
                <div className="font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                  {row.name}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-emerald-700 blue:text-blue-700 dark:text-emerald-300">
                  {row['Confirmed Yes']} Yes · {row['May be']} Maybe
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Transport Breakdown + Key Analytics Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            title="Transport Preference Breakdown"
            subtitle={
              isAdmin
                ? 'Student count per mode · click any row to view names'
                : 'Student count per preferred transport mode'
            }
            action={
              <button
                type="button"
                onClick={() => handleLockedNav('travel', 'Travel & Budget Planner')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
              >
                {!isAdmin && <Lock className="h-3 w-3" />}
                <span>Budget &amp; travel</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          >
            <div className="space-y-3">
              {source.transport.rankings.map((item, idx) => {
                const barColor = item.isFlexible
                  ? isBlue
                    ? '#16A34A'
                    : '#0D9488'
                  : isBlue
                  ? ['#2563EB', '#0EA5E9', '#EAB308'][idx % 3]
                  : ['#059669', '#16A34A', '#0284C7'][idx % 3];

                const rowContent = (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                        {item.label}
                      </span>
                      <span className="flex items-center gap-1.5 araku-num text-emerald-800 blue:text-slate-700 dark:text-emerald-300">
                        <span className="araku-num-chip text-[11px]">{item.count}</span>
                        <span>{item.percentage}%</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-950">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(item.percentage, 3)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </>
                );

                return isAdmin ? (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      const students = filteredResponses.filter(
                        (r) => r.transport === item.label
                      );
                      onInspectStudents({
                        title: `Transport: ${item.label}`,
                        subtitle: item.isFlexible
                          ? 'Students flexible about transport mode'
                          : 'Students preferring this specific transport mode',
                        students,
                      });
                    }}
                    className="block w-full rounded-lg p-2 text-left transition-all hover:bg-emerald-50 blue:hover:bg-blue-50 dark:hover:bg-emerald-900/35"
                  >
                    {rowContent}
                  </button>
                ) : (
                  <div key={item.label} className="block w-full rounded-lg p-2">
                    {rowContent}
                  </div>
                );
              })}
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-7">
          <ChartCard
            title="Key Analytics Insights"
            subtitle="Calculated deterministically from aggregate trip responses"
            action={
              <button
                type="button"
                onClick={() => handleLockedNav('voices', 'Student Voices')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 blue:text-blue-600 blue:hover:text-blue-700 dark:text-emerald-400"
              >
                {!isAdmin && <Lock className="h-3 w-3" />}
                <span>
                  {isAdmin && analytics
                    ? `Read ${analytics.suggestions.totalWithSuggestions} voices`
                    : 'Admin: Student Voices'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summaryInsights.map((insight, idx) => {
                const accentColors = isBlue
                  ? [
                      'text-blue-700',
                      'text-sky-700',
                      'text-emerald-700',
                      'text-amber-700',
                    ]
                  : [
                      'text-emerald-700 dark:text-emerald-400',
                      'text-teal-700 dark:text-teal-400',
                      'text-green-700 dark:text-green-400',
                      'text-amber-700 dark:text-amber-400',
                    ];
                return (
                  <div
                    key={insight.id}
                    className="araku-card-hover flex flex-col justify-between rounded-xl border border-emerald-900/10 bg-[#f6fbf8] p-3.5 blue:border-blue-100 blue:bg-blue-50/50 dark:border-emerald-800/50 dark:bg-[#071310]"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`araku-num text-xl font-extrabold ${
                            accentColors[idx % accentColors.length]
                          }`}
                        >
                          {insight.metricValue}
                        </span>
                        <span className="araku-num-chip text-[10px]">
                          {insight.metricLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-xs font-semibold text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                        {insight.title}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/80 blue:text-slate-600 dark:text-emerald-300/80">
                        {insight.explanation}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};
