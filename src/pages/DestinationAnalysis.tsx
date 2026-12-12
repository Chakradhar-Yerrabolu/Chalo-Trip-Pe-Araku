import React, { useEffect, useMemo, useState } from 'react';
import { Award, Layers, MapPin, TrendingDown } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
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
import { AppTheme, DashboardAnalytics, StudentResponse } from '../types/dashboard';

interface DestinationAnalysisProps {
  analytics: DashboardAnalytics;
  responses: StudentResponse[];
  theme: AppTheme;
  onSelectStudent: (student: StudentResponse) => void;
  onInspectStudents: (sel: ChartDrilldownSelection) => void;
}

type SortMode = 'popular_desc' | 'popular_asc' | 'name_asc';

export const DestinationAnalysis: React.FC<DestinationAnalysisProps> = ({
  analytics,
  responses,
  theme,
  onSelectStudent,
  onInspectStudents,
}) => {
  const [sortMode, setSortMode] = useState<SortMode>('popular_desc');
  const [selectedDestName, setSelectedDestName] = useState<string | null>(null);
  const isDark = theme === 'dark';
  const isBlue = theme === 'blue';

  const tickColor = isDark ? '#a7f3d0' : isBlue ? '#1e3a8a' : '#065f46';
  const gridStroke = isDark ? '#064e3b' : isBlue ? '#bfdbfe' : '#a7f3d0';
  const labelColor = isDark ? '#6ee7b7' : isBlue ? '#1d4ed8' : '#047857';
  const barColors = isBlue
    ? ['#2563EB', '#0EA5E9', '#16A34A', '#EAB308', '#1D4ED8', '#0284C7', '#3B82F6']
    : ['#059669', '#0D9488', '#16A34A', '#14B8A6', '#D97706', '#0284C7', '#10B981'];

  const sortedRankings = useMemo(() => {
    const list = [...analytics.destinations.rankings];
    if (sortMode === 'popular_asc') {
      list.sort((a, b) => a.count - b.count || a.name.localeCompare(b.name));
    } else if (sortMode === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    }
    return list;
  }, [analytics.destinations.rankings, sortMode]);

  const depthDistribution = useMemo(() => {
    const buckets = [
      { id: '0-3', label: '1–3 spots', min: 0, max: 3, students: [] as StudentResponse[] },
      { id: '4-5', label: '4–5 spots', min: 4, max: 5, students: [] as StudentResponse[] },
      { id: '6-8', label: '6–8 spots', min: 6, max: 8, students: [] as StudentResponse[] },
      { id: '9+', label: '9+ spots', min: 9, max: 99, students: [] as StudentResponse[] },
    ];
    for (const r of responses) {
      const len = r.destinations.length;
      const b = buckets.find((bk) => len >= bk.min && len <= bk.max);
      if (b) b.students.push(r);
    }
    return buckets.map((b) => ({
      id: b.id,
      label: b.label,
      count: b.students.length,
      students: b.students,
    }));
  }, [responses]);

  useEffect(() => {
    if (sortedRankings.length === 0) {
      setSelectedDestName(null);
      return;
    }
    if (
      !selectedDestName ||
      !sortedRankings.some((d) => d.name === selectedDestName)
    ) {
      setSelectedDestName(sortedRankings[0].name);
    }
  }, [sortedRankings, selectedDestName]);

  if (analytics.totalResponses === 0 || sortedRankings.length === 0) {
    return (
      <EmptyState
        icon={MapPin}
        title="No destination selections found"
        description="Adjust your global filters to view mandatory visit place selections."
      />
    );
  }

  const mostPopular = analytics.destinations.mostPopular;
  const leastPopular = analytics.destinations.leastPopular;
  const activeDest =
    sortedRankings.find((d) => d.name === selectedDestName) ?? sortedRankings[0];

  const chartHeight = Math.max(320, sortedRankings.length * 34);

  const openDestinationModal = (destName: string) => {
    const found = sortedRankings.find((d) => d.name === destName);
    if (!found) return;
    setSelectedDestName(destName);
    onInspectStudents({
      title: `Destination: ${found.name}`,
      subtitle: `${found.count} student${found.count === 1 ? '' : 's'} (${found.percentage}%) selected this destination`,
      students: found.students,
    });
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Most Popular Destination"
          value={mostPopular ? mostPopular.name : '—'}
          percentage={mostPopular ? `${mostPopular.percentage}%` : undefined}
          subtitle={
            mostPopular
              ? `${mostPopular.count} students · click to inspect`
              : 'No data'
          }
          icon={Award}
          tone="success"
          onClick={() => mostPopular && openDestinationModal(mostPopular.name)}
        />

        <KPICard
          title="Least Popular Destination"
          value={leastPopular ? leastPopular.name : '—'}
          percentage={leastPopular ? `${leastPopular.percentage}%` : undefined}
          subtitle={
            leastPopular
              ? `${leastPopular.count} students · click to inspect`
              : 'No data'
          }
          icon={TrendingDown}
          tone="warning"
          onClick={() => leastPopular && openDestinationModal(leastPopular.name)}
        />

        <KPICard
          title="Total Destination Picks"
          value={analytics.destinations.totalSelections}
          subtitle={`Across ${sortedRankings.length} distinct places`}
          icon={MapPin}
          tone="accent"
        />

        <KPICard
          title="Average Picks per Student"
          value={analytics.destinations.averagePerStudent}
          subtitle="Multi-select responses counted individually"
          icon={Layers}
          tone="neutral"
        />
      </div>

      {/* Ranked Horizontal Bar Chart + Selection Depth */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ChartCard
            title="Destination Popularity Ranking"
            subtitle="Exact student count beside every bar · click any bar to view student list"
            action={
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort destinations"
                className="h-8 rounded-lg border border-emerald-200 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-900 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-100"
              >
                <option value="popular_desc">Most Popular First</option>
                <option value="popular_asc">Least Popular First</option>
                <option value="name_asc">Name A–Z</option>
              </select>
            }
          >
            <div style={{ height: `${chartHeight}px` }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sortedRankings}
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
                    dataKey="name"
                    width={132}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(value, item) => {
                          const pct = (item?.payload?.percentage as number | undefined) ?? 0;
                          return `${value ?? 0} students (${pct}%)`;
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
                      const dest = sortedRankings[index];
                      if (dest) openDestinationModal(dest.name);
                    }}
                  >
                    {sortedRankings.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === activeDest?.name
                            ? isBlue
                              ? '#2563EB'
                              : '#059669'
                            : barColors[idx % barColors.length]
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

        <div className="lg:col-span-4">
          <ChartCard
            title="Spots Picked per Student"
            subtitle="Student count shown per bucket · click any bar"
          >
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={depthDistribution}
                  margin={{ top: 20, right: 8, left: -16, bottom: 0 }}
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
                      <ChartTooltip theme={theme} valueSuffix=" students (click)" />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                    cursor="pointer"
                    onClick={(_entry, index) => {
                      const bucket = depthDistribution[index];
                      if (bucket) {
                        onInspectStudents({
                          title: `Selection Depth: ${bucket.label}`,
                          subtitle: 'Students who selected this many destinations',
                          students: bucket.students,
                        });
                      }
                    }}
                  >
                    {depthDistribution.map((b, idx) => (
                      <Cell
                        key={b.id}
                        fill={
                          isBlue
                            ? ['#2563EB', '#0EA5E9', '#16A34A', '#EAB308'][idx % 4]
                            : ['#059669', '#0D9488', '#16A34A', '#D97706'][idx % 4]
                        }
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
          </ChartCard>
        </div>
      </div>

      {/* Ranking Table + Interactive Destination Explorer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartCard
            title="Destination Ranking Table"
            subtitle="Click any row to inspect student votes"
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-900/15 text-emerald-800/75 blue:border-blue-100 blue:text-slate-500 dark:border-emerald-800/50 dark:text-emerald-300/75">
                    <th className="py-2.5 pr-3 font-medium">Rank</th>
                    <th className="px-3 py-2.5 font-medium">Destination</th>
                    <th className="px-3 py-2.5 text-right font-medium">Votes</th>
                    <th className="pl-3 py-2.5 text-right font-medium">% of Students</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10 blue:divide-blue-100 dark:divide-emerald-800/40">
                  {sortedRankings.map((dest, idx) => {
                    const isSelected = dest.name === activeDest?.name;
                    return (
                      <tr
                        key={dest.name}
                        onClick={() => openDestinationModal(dest.name)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-50/90 blue:bg-blue-50/90 dark:bg-emerald-950/50'
                            : 'hover:bg-emerald-50/60 blue:hover:bg-blue-50/60 dark:hover:bg-emerald-900/30'
                        }`}
                      >
                        <td className="py-2.5 pr-3 araku-num">
                          <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-emerald-100/80 text-[11px] font-bold text-emerald-800 blue:bg-blue-100 blue:text-blue-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                            #{idx + 1}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                          {dest.name}
                        </td>
                        <td className="px-3 py-2.5 text-right araku-num">
                          <span className="araku-num-chip">{dest.count}</span>
                        </td>
                        <td className="pl-3 py-2.5 text-right araku-num font-semibold text-emerald-800/80 blue:text-slate-600 dark:text-emerald-300/80">
                          {dest.percentage}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title={activeDest ? activeDest.name : 'Destination Explorer'}
            subtitle={
              activeDest
                ? `${activeDest.count} students (${activeDest.percentage}%) selected this destination`
                : 'Select a destination'
            }
          >
            {activeDest && (
              <div className="max-h-[460px] divide-y divide-emerald-900/10 overflow-y-auto blue:divide-blue-100 dark:divide-emerald-800/40">
                {activeDest.students.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => onSelectStudent(student)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 px-1 text-left transition-colors hover:bg-emerald-50/70 blue:hover:bg-blue-50/70 dark:hover:bg-emerald-900/30"
                  >
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                        {student.name}
                      </span>
                      <span className="block text-[11px] text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                        Interest: {student.interest === 'Maybe' ? 'May be' : student.interest}{' '}
                        · Day 2: {student.day2}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 shrink-0 blue:text-blue-600 dark:text-emerald-400">
                      View
                    </span>
                  </button>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  );
};
