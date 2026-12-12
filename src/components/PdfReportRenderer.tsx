import React from 'react';
import { format } from 'date-fns';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardAnalytics, FilterState } from '../types/dashboard';
import { PublicOverviewPayload } from '../utils/googleSheets';
import { BudgetSummary } from './BudgetCalculator';

interface PdfReportRendererProps {
  reportRef: React.RefObject<HTMLDivElement | null>;
  analytics: DashboardAnalytics | null;
  publicOverview: PublicOverviewPayload | null;
  totalAllCount: number;
  filteredCount: number;
  filters: FilterState;
  isFiltered: boolean;
  isAdmin: boolean;
  budgetSummary: BudgetSummary | null;
}

function describeActiveFilters(filters: FilterState): string {
  const parts: string[] = [];
  if (filters.search.trim()) parts.push(`Search: "${filters.search.trim()}"`);
  if (filters.interest !== 'all') parts.push(`Interest: ${filters.interest}`);
  if (filters.dateJan19_20 !== 'all') parts.push(`Jan 19–20: ${filters.dateJan19_20}`);
  if (filters.dateJan21_22 !== 'all') parts.push(`Jan 21–22: ${filters.dateJan21_22}`);
  if (filters.dateJan23_24 !== 'all') parts.push(`Jan 23–24: ${filters.dateJan23_24}`);
  if (filters.destination !== 'all') parts.push(`Place: ${filters.destination}`);
  if (filters.day2 !== 'all') parts.push(`Day 2: ${filters.day2}`);
  if (filters.transport !== 'all') parts.push(`Transport: ${filters.transport}`);
  if (filters.accommodation !== 'all') parts.push(`Stay: ${filters.accommodation}`);
  return parts.length > 0 ? parts.join(' | ') : 'All Student Responses (No active filters)';
}

const PAGE_STYLE: React.CSSProperties = {
  width: '794px',
  backgroundColor: '#ffffff',
  color: '#062c22',
  padding: '28px',
  boxSizing: 'border-box',
  fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const CARD_STYLE: React.CSSProperties = {
  border: '1px solid #d1fae5',
  borderRadius: '10px',
  padding: '16px',
  backgroundColor: '#ffffff',
};

export const PdfReportRenderer: React.FC<PdfReportRendererProps> = ({
  reportRef,
  analytics,
  publicOverview,
  totalAllCount,
  filteredCount,
  filters,
  isFiltered,
  isAdmin,
  budgetSummary,
}) => {
  const source = analytics ?? publicOverview;
  if (!source) return null;

  const mostDate = source.dates.mostAvailableDate;
  const topDests = source.destinations.rankings.slice(0, 10);

  const interestData = source.interest.breakdown.map((item) => ({
    name: item.label === 'Maybe' ? 'May be' : item.label,
    value: item.count,
    percentage: item.percentage,
    color:
      item.label === 'Yes'
        ? '#059669'
        : item.label === 'Maybe'
        ? '#D97706'
        : item.label === 'No'
        ? '#DC2626'
        : '#64748B',
  }));

  const dateData = source.dates.metrics.map((m) => ({
    name: m.shortLabel,
    Available: m.available,
    'Not Available': m.notAvailable,
  }));

  const scopeCount = isAdmin ? filteredCount : source.totalResponses;

  return (
    <div
      ref={reportRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: '-10000px',
        top: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      {/* PAGE 1: Executive Header, KPIs, Interest & Date Availability */}
      <div data-pdf-page="1" style={PAGE_STYLE}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #059669',
            paddingBottom: '14px',
            marginBottom: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#064e3b' }}>
              Chalo Trip Pe Araku — Executive Summary
            </div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
              Aggregate Trip Analytics Report (2 Days / 1 Night · Privacy-Protected)
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '11px', color: '#64748b' }}>
            <div>Generated {format(new Date(), 'MMM d, yyyy · HH:mm')}</div>
            <div style={{ marginTop: '2px', fontWeight: 600, color: '#065f46' }}>
              Scope: {scopeCount} of {totalAllCount} students
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            padding: '10px 14px',
            fontSize: '11px',
            color: '#14532d',
            marginBottom: '18px',
          }}
        >
          <strong>Report Scope:</strong>{' '}
          {isAdmin && isFiltered ? describeActiveFilters(filters) : 'Aggregate Student Preferences (Individual voices excluded)'}
        </div>

        {/* 4 KPI Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div style={{ ...CARD_STYLE, backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }}>
            <div style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>
              Total Responses
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
              {source.totalResponses}
            </div>
            <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
              {isAdmin && isFiltered ? `Of ${totalAllCount} total` : 'Valid submissions'}
            </div>
          </div>

          <div style={{ ...CARD_STYLE, backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }}>
            <div style={{ fontSize: '11px', color: '#065f46', fontWeight: 600 }}>
              Definitely Interested
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#047857', marginTop: '6px' }}>
              {source.interest.yesCount}{' '}
              <span style={{ fontSize: '12px' }}>({source.interest.yesPercentage}%)</span>
            </div>
            <div style={{ fontSize: '10px', color: '#065f46', marginTop: '4px' }}>
              Confirmed Yes
            </div>
          </div>

          <div style={{ ...CARD_STYLE, backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
            <div style={{ fontSize: '11px', color: '#92400e', fontWeight: 600 }}>
              Maybe Interested
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#b45309', marginTop: '6px' }}>
              {source.interest.maybeCount}{' '}
              <span style={{ fontSize: '12px' }}>({source.interest.maybePercentage}%)</span>
            </div>
            <div style={{ fontSize: '10px', color: '#92400e', marginTop: '4px' }}>
              Responded May be
            </div>
          </div>

          <div style={{ ...CARD_STYLE, backgroundColor: '#f0fdfa', borderColor: '#99f6e4' }}>
            <div style={{ fontSize: '11px', color: '#115e59', fontWeight: 600 }}>
              Most Available Date
            </div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f766e', marginTop: '8px' }}>
              {mostDate ? mostDate.shortLabel : '—'}
            </div>
            <div style={{ fontSize: '10px', color: '#115e59', marginTop: '4px' }}>
              {mostDate ? `${mostDate.available} available (${mostDate.availabilityPercentage}%)` : '—'}
            </div>
          </div>
        </div>

        {/* Interest + Dates Row with explicit counts */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '18px',
          }}
        >
          <div style={CARD_STYLE}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px', color: '#064e3b' }}>
              Interest Distribution (Student Counts)
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px' }}>
              Exact number of students in each class
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <PieChart width={175} height={175}>
                <Pie
                  data={interestData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={66}
                  isAnimationActive={false}
                  label={({ value }) => `${value}`}
                >
                  {interestData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
              <div style={{ flex: 1, fontSize: '11px' }}>
                {interestData.map((d) => (
                  <div
                    key={d.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 0',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          backgroundColor: d.color,
                          display: 'inline-block',
                          borderRadius: '2px',
                        }}
                      />
                      {d.name}
                    </span>
                    <strong>
                      {d.value} students ({d.percentage}%)
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={CARD_STYLE}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px', color: '#064e3b' }}>
              Date Availability Comparison (Student Counts)
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px' }}>
              Available vs Not Available count per window
            </div>
            <BarChart width={330} height={185} data={dateData} margin={{ top: 18, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#475569' }} />
              <Bar dataKey="Available" fill="#059669" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="Available" position="top" style={{ fontSize: 10, fontWeight: 700, fill: '#047857' }} />
              </Bar>
              <Bar dataKey="Not Available" fill="#e11d48" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="Not Available" position="top" style={{ fontSize: 10, fontWeight: 700, fill: '#be123c' }} />
              </Bar>
            </BarChart>
          </div>
        </div>

        {/* Date Compatibility Matrix */}
        <div style={CARD_STYLE}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', color: '#064e3b' }}>
            Date Compatibility Breakdown
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            {source.dates.compatibility.map((b) => (
              <div
                key={b.id}
                style={{
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  padding: '10px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#14532d' }}>
                  {b.label}
                </div>
                <div style={{ fontSize: '17px', fontWeight: 700, color: '#047857', marginTop: '4px' }}>
                  {b.count} students{' '}
                  <span style={{ fontSize: '10.5px', color: '#475569' }}>({b.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PAGE 2: Destinations, Transport, Day 2, Accommodation & Budget (NO Student Advices) */}
      <div data-pdf-page="2" style={PAGE_STYLE}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '2px solid #059669',
            paddingBottom: '10px',
            marginBottom: '18px',
            fontSize: '12px',
            color: '#065f46',
          }}
        >
          <strong>Chalo Trip Pe Araku — Destinations, Logistics &amp; 1-Night Budget</strong>
          <span>Page 2</span>
        </div>

        <div style={{ ...CARD_STYLE, marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px', color: '#064e3b' }}>
            Top Mandatory Destinations ({source.destinations.totalSelections} total selections)
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px' }}>
            Exact student vote count labeled beside each destination bar
          </div>
          <BarChart
            width={700}
            height={265}
            data={topDests}
            layout="vertical"
            margin={{ top: 4, right: 75, left: 10, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#475569' }} />
            <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 10, fill: '#334155' }} />
            <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} isAnimationActive={false}>
              <LabelList
                dataKey="count"
                position="right"
                formatter={(v: unknown) => `${v ?? 0} students`}
                style={{ fontSize: 10, fontWeight: 700, fill: '#047857' }}
              />
            </Bar>
          </BarChart>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '16px',
          }}
        >
          <div style={CARD_STYLE}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#064e3b' }}>
              Day 2 Destination Preferences
            </div>
            {source.day2.rankings.map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid #f1f5f9',
                  fontSize: '11px',
                }}
              >
                <span>{item.label}</span>
                <strong>
                  {item.count} students ({item.percentage}%)
                </strong>
              </div>
            ))}
          </div>

          <div style={CARD_STYLE}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#064e3b' }}>
              Transport Preferences ({source.transport.flexibleCount} flexible)
            </div>
            {source.transport.rankings.map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid #f1f5f9',
                  fontSize: '11px',
                }}
              >
                <span>{item.label}</span>
                <strong>
                  {item.count} students ({item.percentage}%)
                </strong>
              </div>
            ))}
          </div>
        </div>

        {/* Accommodation Counts */}
        <div style={{ ...CARD_STYLE, marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#064e3b' }}>
            Accommodation Preferences (1 Night Stay)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {source.accommodation.rankings.map((a) => (
              <div
                key={a.label}
                style={{
                  border: '1px solid #d1fae5',
                  borderRadius: '8px',
                  padding: '10px',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#065f46' }}>
                  {a.label}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                  {a.count} students{' '}
                  <span style={{ fontSize: '11px', color: '#64748b' }}>({a.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 1-Night Budget Benchmark (only rendered when budgetSummary available) */}
        {budgetSummary && budgetSummary.studentCount > 0 && (
          <div style={{ ...CARD_STYLE, backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px', color: '#064e3b' }}>
              Projected Per-Student Budget (2 Days / 1 Night Only)
            </div>
            <div style={{ fontSize: '11px', color: '#475569', marginBottom: '10px' }}>
              Estimated across transport, 1-night room/tent stay, 2-day meals, and sightseeing tickets
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div style={{ ...CARD_STYLE, backgroundColor: '#ffffff', borderColor: '#a7f3d0' }}>
                <div style={{ fontSize: '11px', color: '#065f46' }}>Minimum Estimate</div>
                <div style={{ fontSize: '19px', fontWeight: 700, color: '#047857', marginTop: '4px' }}>
                  ₹{budgetSummary.min.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ ...CARD_STYLE, backgroundColor: '#ffffff', borderColor: '#99f6e4' }}>
                <div style={{ fontSize: '11px', color: '#0f766e' }}>Average Estimate</div>
                <div style={{ fontSize: '19px', fontWeight: 700, color: '#0f766e', marginTop: '4px' }}>
                  ₹{budgetSummary.avg.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ ...CARD_STYLE, backgroundColor: '#ffffff', borderColor: '#fde68a' }}>
                <div style={{ fontSize: '11px', color: '#92400e' }}>Maximum Estimate</div>
                <div style={{ fontSize: '19px', fontWeight: 700, color: '#b45309', marginTop: '4px' }}>
                  ₹{budgetSummary.max.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
