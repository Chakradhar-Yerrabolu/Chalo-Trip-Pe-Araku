import React from 'react';
import { BedDouble, Bus, Compass, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BudgetCalculator,
  BudgetPricingConfig,
} from '../components/BudgetCalculator';
import { ChartCard } from '../components/ChartCard';
import { ChartDrilldownSelection } from '../components/ChartStudentsModal';
import { ChartTooltip } from '../components/ChartTooltip';
import { EmptyState } from '../components/EmptyState';
import { KPICard } from '../components/KPICard';
import { AppTheme, DashboardAnalytics, StudentResponse } from '../types/dashboard';

interface TravelAccommodationProps {
  analytics: DashboardAnalytics;
  responses: StudentResponse[];
  isFiltered: boolean;
  theme: AppTheme;
  pricing: BudgetPricingConfig;
  onPricingChange: (next: BudgetPricingConfig) => void;
  onResetPricing: () => void;
  onInspectStudents: (sel: ChartDrilldownSelection) => void;
}

export const TravelAccommodation: React.FC<TravelAccommodationProps> = ({
  analytics,
  responses,
  isFiltered,
  theme,
  pricing,
  onPricingChange,
  onResetPricing,
  onInspectStudents,
}) => {
  const isDark = theme === 'dark';
  const isBlue = theme === 'blue';

  const tickColor = isDark ? '#a7f3d0' : isBlue ? '#1e3a8a' : '#065f46';
  const gridStroke = isDark ? '#064e3b' : isBlue ? '#bfdbfe' : '#a7f3d0';
  const labelColor = isDark ? '#6ee7b7' : isBlue ? '#1d4ed8' : '#047857';
  const palette = isBlue
    ? ['#2563EB', '#0EA5E9', '#16A34A', '#EAB308', '#1D4ED8']
    : ['#059669', '#0D9488', '#16A34A', '#D97706', '#0284C7'];
  const flexColor = isBlue ? '#0EA5E9' : '#14B8A6';

  if (analytics.totalResponses === 0) {
    return (
      <EmptyState
        title="No travel or accommodation data"
        description="Adjust your global filters to analyze Day 2, transportation, and accommodation preferences."
      />
    );
  }

  const openDay2Drilldown = (label: string) => {
    const students = responses.filter((r) => r.day2 === label);
    onInspectStudents({
      title: `Day 2: ${label}`,
      subtitle: 'Students selecting this Day 2 option',
      students,
    });
  };

  const openTransportDrilldown = (label: string) => {
    const students = responses.filter((r) => r.transport === label);
    onInspectStudents({
      title: `Transport: ${label}`,
      subtitle: 'Students selecting this transportation option',
      students,
    });
  };

  const openAccomOptionDrilldown = (label: string) => {
    const students = responses.filter((r) => r.accommodation.includes(label));
    onInspectStudents({
      title: `Accommodation: ${label}`,
      subtitle: 'Students whose selection includes this stay option',
      students,
    });
  };

  const openAccomComboDrilldown = (comboOptions: string[], label: string) => {
    const targetSorted = [...comboOptions].sort().join('|');
    const students = responses.filter(
      (r) => [...r.accommodation].sort().join('|') === targetSorted
    );
    onInspectStudents({
      title: `Stay Combination: ${label}`,
      subtitle: 'Students who picked this exact accommodation combination',
      students,
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Top Specific Day 2 Pick"
          value={analytics.day2.topOption?.label ?? '—'}
          percentage={
            analytics.day2.topOption
              ? `${analytics.day2.topOption.percentage}%`
              : undefined
          }
          subtitle={`${analytics.day2.flexibleCount} students flexible · click to inspect`}
          icon={Compass}
          tone="accent"
          onClick={() =>
            analytics.day2.topOption &&
            openDay2Drilldown(analytics.day2.topOption.label)
          }
        />

        <KPICard
          title="Specific Vehicle Votes"
          value={analytics.transport.specificCount}
          percentage={`${analytics.transport.specificPercentage}%`}
          subtitle={
            analytics.transport.topSpecificOption
              ? `Led by ${analytics.transport.topSpecificOption.label}`
              : 'No specific vehicle selected'
          }
          icon={Bus}
          tone="neutral"
          onClick={() =>
            onInspectStudents({
              title: 'Specific Vehicle Preferences',
              subtitle: 'Students who named a specific transport mode',
              students: responses.filter(
                (r) => !r.transportFlexible && r.transport !== 'Not specified'
              ),
            })
          }
        />

        <KPICard
          title="Transport Flexible"
          value={analytics.transport.flexibleCount}
          percentage={`${analytics.transport.flexiblePercentage}%`}
          subtitle='Answered "Anything is fine" · click'
          icon={Sparkles}
          tone="success"
          onClick={() => openTransportDrilldown('Anything is fine')}
        />

        <KPICard
          title="Top Stay Combination"
          value={analytics.accommodation.mostCommonCombo?.label ?? '—'}
          percentage={
            analytics.accommodation.mostCommonCombo
              ? `${analytics.accommodation.mostCommonCombo.percentage}%`
              : undefined
          }
          subtitle={`${analytics.accommodation.mostCommonCombo?.count ?? 0} students · click to inspect`}
          icon={BedDouble}
          tone="warning"
          onClick={() =>
            analytics.accommodation.mostCommonCombo &&
            openAccomComboDrilldown(
              analytics.accommodation.mostCommonCombo.options,
              analytics.accommodation.mostCommonCombo.label
            )
          }
        />
      </div>

      {/* 2D/1N BUDGET & TIMEWISE PLANNER */}
      <BudgetCalculator
        responses={responses}
        pricing={pricing}
        theme={theme}
        onPricingChange={onPricingChange}
        onResetPricing={onResetPricing}
        isFiltered={isFiltered}
        onInspectStudents={onInspectStudents}
      />

      {/* DAY 2 PREFERENCE ANALYSIS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
            Day 2 Destination Preferences
          </h2>
          <p className="text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
            Exact student counts shown per option · click any slice, bar, or row to view student names
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Day 2 Share Breakdown" subtitle="Distribution across all Day 2 options">
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
              <div className="h-56 sm:col-span-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.day2.rankings}
                      dataKey="count"
                      nameKey="label"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="none"
                      label={({ value }) => `${value}`}
                      cursor="pointer"
                      onClick={(_entry, index) => {
                        const item = analytics.day2.rankings[index];
                        if (item) openDay2Drilldown(item.label);
                      }}
                    >
                      {analytics.day2.rankings.map((entry, idx) => (
                        <Cell
                          key={entry.label}
                          fill={
                            entry.isFlexible
                              ? flexColor
                              : palette[idx % palette.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      cursor={false}
                      content={
                        <ChartTooltip
                          theme={theme}
                          valueSuffix=" students (click)"
                        />
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 sm:col-span-2">
                {analytics.day2.rankings.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => openDay2Drilldown(item.label)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-900/10 bg-[#f6fbf8] px-2.5 py-2 text-xs transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-100 blue:bg-blue-50/50 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{
                          backgroundColor: item.isFlexible
                            ? flexColor
                            : palette[idx % palette.length],
                        }}
                      />
                      <span className="truncate text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-emerald-950 tabular-nums shrink-0 blue:text-blue-900 dark:text-emerald-100">
                      {item.count} ({item.percentage}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </ChartCard>

          <ChartCard title="Day 2 Preference Ranking" subtitle="Click any bar to view student names">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.day2.rankings}
                  layout="vertical"
                  margin={{ top: 4, right: 48, left: 6, bottom: 4 }}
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
                    dataKey="label"
                    width={120}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val, item) => {
                          const pct = (item?.payload?.percentage as number | undefined) ?? 0;
                          return `${val ?? 0} students (${pct}%)`;
                        }}
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={22}
                    cursor="pointer"
                    onClick={(_entry, index) => {
                      const item = analytics.day2.rankings[index];
                      if (item) openDay2Drilldown(item.label);
                    }}
                  >
                    {analytics.day2.rankings.map((entry, idx) => (
                      <Cell
                        key={entry.label}
                        fill={
                          entry.isFlexible
                            ? flexColor
                            : palette[idx % palette.length]
                        }
                      />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="right"
                      style={{ fontSize: 11, fontWeight: 700, fill: labelColor }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* TRANSPORTATION ANALYSIS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
            Transportation Preferences
          </h2>
          <p className="text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
            Exact student counts shown per mode · click any slice or bar to inspect students
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard
            title="Transport Distribution"
            subtitle="Specific modes vs flexible responses"
          >
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
              <div className="h-56 sm:col-span-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.transport.rankings}
                      dataKey="count"
                      nameKey="label"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="none"
                      label={({ value }) => `${value}`}
                      cursor="pointer"
                      onClick={(_entry, index) => {
                        const item = analytics.transport.rankings[index];
                        if (item) openTransportDrilldown(item.label);
                      }}
                    >
                      {analytics.transport.rankings.map((entry, idx) => (
                        <Cell
                          key={entry.label}
                          fill={
                            entry.isFlexible
                              ? flexColor
                              : palette[idx % palette.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      cursor={false}
                      content={
                        <ChartTooltip
                          theme={theme}
                          valueSuffix=" students (click)"
                        />
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 sm:col-span-2">
                {analytics.transport.rankings.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => openTransportDrilldown(item.label)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-900/10 bg-[#f6fbf8] px-2.5 py-2 text-xs transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-100 blue:bg-blue-50/50 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{
                          backgroundColor: item.isFlexible
                            ? flexColor
                            : palette[idx % palette.length],
                        }}
                      />
                      <span className="truncate text-emerald-950 blue:text-slate-800 dark:text-emerald-100">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-emerald-950 tabular-nums shrink-0 blue:text-blue-900 dark:text-emerald-100">
                      {item.count} ({item.percentage}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </ChartCard>

          <ChartCard
            title="Transport Mode Ranking"
            subtitle="Click any bar to inspect students"
          >
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.transport.rankings}
                  layout="vertical"
                  margin={{ top: 4, right: 48, left: 6, bottom: 4 }}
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
                    dataKey="label"
                    width={150}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val, item) => {
                          const pct = (item?.payload?.percentage as number | undefined) ?? 0;
                          return `${val ?? 0} students (${pct}%)`;
                        }}
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={22}
                    cursor="pointer"
                    onClick={(_entry, index) => {
                      const item = analytics.transport.rankings[index];
                      if (item) openTransportDrilldown(item.label);
                    }}
                  >
                    {analytics.transport.rankings.map((entry, idx) => (
                      <Cell
                        key={entry.label}
                        fill={
                          entry.isFlexible
                            ? flexColor
                            : palette[idx % palette.length]
                        }
                      />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="right"
                      style={{ fontSize: 11, fontWeight: 700, fill: labelColor }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* ACCOMMODATION ANALYSIS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
            Accommodation Analysis (1-Night Stay)
          </h2>
          <p className="text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
            Multi-select column: click any bar or combination to view student names
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard
            title="Accommodation Option Popularity"
            subtitle={`${analytics.accommodation.totalSelections} total selections across ${analytics.totalResponses} students`}
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.accommodation.rankings}
                  margin={{ top: 20, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridStroke}
                    className="dark:opacity-35"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: tickColor }}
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
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val, item) => {
                          const pct = (item?.payload?.percentage as number | undefined) ?? 0;
                          return `${val ?? 0} students (${pct}%)`;
                        }}
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={56}
                    cursor="pointer"
                    onClick={(_entry, index) => {
                      const item = analytics.accommodation.rankings[index];
                      if (item) openAccomOptionDrilldown(item.label);
                    }}
                  >
                    {analytics.accommodation.rankings.map((entry, idx) => (
                      <Cell
                        key={entry.label}
                        fill={palette[idx % palette.length]}
                      />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="top"
                      style={{ fontSize: 11, fontWeight: 700, fill: labelColor }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-emerald-900/10 pt-4 sm:grid-cols-3 blue:border-blue-100 dark:border-emerald-800/45">
              {analytics.accommodation.rankings.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => openAccomOptionDrilldown(opt.label)}
                  className="rounded-lg border border-emerald-900/10 bg-[#f6fbf8] p-2.5 text-left transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-100 blue:bg-blue-50/50 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#071310] dark:hover:border-emerald-600"
                >
                  <span className="block text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                    {opt.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-semibold text-emerald-950 tabular-nums blue:text-blue-900 dark:text-emerald-100">
                    {opt.count} ({opt.percentage}%)
                  </span>
                </button>
              ))}
            </div>
          </ChartCard>

          <ChartCard
            title="Accommodation Combinations Breakdown"
            subtitle="Click any combination row to inspect student names"
          >
            <div className="space-y-2.5">
              {analytics.accommodation.combinations.map((combo, index) => {
                const color = palette[index % palette.length];
                return (
                  <button
                    key={combo.label}
                    type="button"
                    onClick={() =>
                      openAccomComboDrilldown(combo.options, combo.label)
                    }
                    className="block w-full space-y-1.5 rounded-lg p-2 text-left transition-all hover:bg-emerald-50 blue:hover:bg-blue-50 dark:hover:bg-emerald-900/35"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] text-emerald-700/60 tabular-nums blue:text-blue-600/70">
                          {index + 1}.
                        </span>
                        <span className="truncate font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                          {combo.label}
                        </span>
                      </div>
                      <span className="font-mono text-emerald-800 tabular-nums shrink-0 blue:text-blue-800 dark:text-emerald-300">
                        {combo.count} students ({combo.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100 blue:bg-blue-100 dark:bg-emerald-950">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(combo.percentage, 3)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </ChartCard>
        </div>
      </section>
    </div>
  );
};
