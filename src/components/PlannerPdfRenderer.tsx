import React from 'react';
import { format } from 'date-fns';

export interface PlannerPdfBudgetRow {
  category: string;
  item: string;
  basis: string;
  perStudent: number;
  groupTotal: number;
}

export interface PlannerPdfTicketRow {
  name: string;
  timing: string;
  avgTime: string;
  allottedTime: string;
  fee: number;
}

export interface PlannerPdfScheduleRow {
  day: 'Day 1' | 'Day 2';
  time: string;
  activity: string;
  routeBadge: string;
  locationNote: string;
  avgTime: string;
  allottedTime: string;
  ticketFee: number;
}

interface PlannerPdfRendererProps {
  reportRef: React.RefObject<HTMLDivElement | null>;
  groupSize: number;
  comboLabel: string;
  transportLabel: string;
  stayLabel: string;
  day2Label: string;
  minPerStudent: number;
  avgPerStudent: number;
  maxPerStudent: number;
  selectedPerStudent: number;
  selectedGroupTotal: number;
  budgetRows: PlannerPdfBudgetRow[];
  selectedTickets: PlannerPdfTicketRow[];
  scheduleRows: PlannerPdfScheduleRow[];
}

const PAGE_STYLE: React.CSSProperties = {
  width: '794px',
  backgroundColor: '#ffffff',
  color: '#062c22',
  padding: '26px',
  boxSizing: 'border-box',
  fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const TH_STYLE: React.CSSProperties = {
  textAlign: 'left',
  padding: '7px 8px',
  fontSize: '9.5px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: '#065f46',
  backgroundColor: '#ecfdf5',
  borderBottom: '1px solid #a7f3d0',
};

const TD_STYLE: React.CSSProperties = {
  padding: '6px 8px',
  fontSize: '10.5px',
  color: '#1e293b',
  borderBottom: '1px solid #e2e8f0',
  verticalAlign: 'top',
};

export const PlannerPdfRenderer: React.FC<PlannerPdfRendererProps> = ({
  reportRef,
  groupSize,
  comboLabel,
  transportLabel,
  stayLabel,
  day2Label,
  minPerStudent,
  avgPerStudent,
  maxPerStudent,
  selectedPerStudent,
  selectedGroupTotal,
  budgetRows,
  selectedTickets,
  scheduleRows,
}) => {
  const day1Rows = scheduleRows.filter((r) => r.day === 'Day 1');
  const day2Rows = scheduleRows.filter((r) => r.day === 'Day 2');

  return (
    <div
      ref={reportRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: '-12000px',
        top: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      {/* PAGE 1: 2D/1N Araku Budget Breakdown Table */}
      <div data-pdf-page="planner-1" style={PAGE_STYLE}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #059669',
            paddingBottom: '12px',
            marginBottom: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '19px', fontWeight: 700, color: '#064e3b' }}>
              Chalo Trip Pe Araku — 2 Days / 1 Night Budget Plan
            </div>
            <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>
              Strategy: {comboLabel} · Itemized Transport, 1-Night Stay, Food &amp; Dynamic Entrance Tickets
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '10px', color: '#64748b' }}>
            <div>Generated {format(new Date(), 'MMM d, yyyy · HH:mm')}</div>
            <div style={{ marginTop: '2px', fontWeight: 600, color: '#065f46' }}>
              Group Size: {groupSize} Students
            </div>
          </div>
        </div>

        {/* Summary Metadata Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px',
            marginBottom: '14px',
          }}
        >
          <div style={{ border: '1px solid #a7f3d0', borderRadius: '8px', padding: '10px', backgroundColor: '#ecfdf5' }}>
            <div style={{ fontSize: '10px', color: '#065f46', fontWeight: 600 }}>Selected Plan / Student</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#047857', marginTop: '4px' }}>
              ₹{selectedPerStudent.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '9px', color: '#047857', marginTop: '2px' }}>
              Group: ₹{selectedGroupTotal.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ border: '1px solid #d1fae5', borderRadius: '8px', padding: '10px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '10px', color: '#475569', fontWeight: 600 }}>Minimum Option Path</div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
              ₹{minPerStudent.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>Budget saver config</div>
          </div>
          <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '10px', color: '#475569', fontWeight: 600 }}>Survey Mean Estimate</div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
              ₹{avgPerStudent.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>Student preference avg</div>
          </div>
          <div style={{ border: '1px solid #fde68a', borderRadius: '8px', padding: '10px', backgroundColor: '#fffbeb' }}>
            <div style={{ fontSize: '10px', color: '#92400e', fontWeight: 600 }}>Maximum Option Path</div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#b45309', marginTop: '4px' }}>
              ₹{maxPerStudent.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '9px', color: '#92400e', marginTop: '2px' }}>With premium add-ons</div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '10.5px',
            color: '#14532d',
            marginBottom: '12px',
          }}
        >
          <strong>Selected Configuration:</strong> {transportLabel} · {stayLabel} (1 Night only: Day 1 8:00 PM + 1h Campfire Night – Day 2 03:30 AM vacate) · Day 2 Summit by 06:00 AM: {day2Label}
        </div>

        {/* Itemized Budget Table */}
        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#064e3b', marginBottom: '6px' }}>
          Itemized Trip Budget Breakdown
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #cbd5e1', marginBottom: '14px' }}>
          <thead>
            <tr>
              <th style={TH_STYLE}>Category</th>
              <th style={TH_STYLE}>Line Item</th>
              <th style={TH_STYLE}>Rate Basis</th>
              <th style={{ ...TH_STYLE, textAlign: 'right' }}>Per Student</th>
              <th style={{ ...TH_STYLE, textAlign: 'right' }}>Group ({groupSize})</th>
            </tr>
          </thead>
          <tbody>
            {budgetRows.map((row, idx) => (
              <tr key={`${row.category}-${idx}`} style={{ backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                <td style={{ ...TD_STYLE, fontWeight: 600, color: '#065f46' }}>{row.category}</td>
                <td style={TD_STYLE}>{row.item}</td>
                <td style={{ ...TD_STYLE, color: '#475569' }}>{row.basis}</td>
                <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 600 }}>
                  ₹{row.perStudent.toLocaleString('en-IN')}
                </td>
                <td style={{ ...TD_STYLE, textAlign: 'right', color: '#334155' }}>
                  ₹{row.groupTotal.toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
            <tr style={{ backgroundColor: '#ecfdf5' }}>
              <td colSpan={3} style={{ ...TD_STYLE, fontWeight: 700, color: '#064e3b', borderBottom: 'none' }}>
                TOTAL ESTIMATED COST (2 Days / 1 Night)
              </td>
              <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 700, fontSize: '12px', color: '#047857', borderBottom: 'none' }}>
                ₹{selectedPerStudent.toLocaleString('en-IN')}
              </td>
              <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 700, fontSize: '12px', color: '#047857', borderBottom: 'none' }}>
                ₹{selectedGroupTotal.toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Selected Entrance Tickets Table */}
        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#064e3b', marginBottom: '6px' }}>
          Selected Sightseeing Places, Timings &amp; Entrance Tickets ({selectedTickets.length} places)
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #cbd5e1' }}>
          <thead>
            <tr>
              <th style={TH_STYLE}>#</th>
              <th style={TH_STYLE}>Visit Place</th>
              <th style={TH_STYLE}>Planned Clock Slot</th>
              <th style={TH_STYLE}>Avg Time</th>
              <th style={TH_STYLE}>Allotted</th>
              <th style={{ ...TH_STYLE, textAlign: 'right' }}>Ticket (₹)</th>
            </tr>
          </thead>
          <tbody>
            {selectedTickets.map((t, idx) => (
              <tr key={t.name} style={{ backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                <td style={{ ...TD_STYLE, width: '26px', color: '#64748b' }}>{idx + 1}</td>
                <td style={{ ...TD_STYLE, fontWeight: 600 }}>{t.name}</td>
                <td style={{ ...TD_STYLE, color: '#475569', whiteSpace: 'nowrap' }}>{t.timing}</td>
                <td style={{ ...TD_STYLE, color: '#475569', whiteSpace: 'nowrap' }}>{t.avgTime}</td>
                <td style={{ ...TD_STYLE, fontWeight: 600, color: '#065f46', whiteSpace: 'nowrap' }}>{t.allottedTime}</td>
                <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 600 }}>
                  ₹{t.fee.toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGE 2: Timewise 2-Day / 1-Night Itinerary Table */}
      <div data-pdf-page="planner-2" style={PAGE_STYLE}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #059669',
            paddingBottom: '12px',
            marginBottom: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '19px', fontWeight: 700, color: '#064e3b' }}>
              Chalo Trip Pe Araku — Chronological Route &amp; Buffers
            </div>
            <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>
              Includes 1-hr Breakfast, 2-hr Lunch, &amp; Group Coordination Buffers · Avg Time vs Allotted Time
            </div>
          </div>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#065f46' }}>Page 2</div>
        </div>

        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#064e3b', marginBottom: '6px' }}>
          Day 1 Schedule — Araku Corridor, Stay Check-In &amp; 1-Hr Musical Campfire
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #cbd5e1', marginBottom: '14px' }}>
          <thead>
            <tr>
              <th style={{ ...TH_STYLE, width: '112px' }}>Clock Slot</th>
              <th style={TH_STYLE}>Stop / Activity</th>
              <th style={TH_STYLE}>Route &amp; Coordination Note</th>
              <th style={{ ...TH_STYLE, width: '62px' }}>Avg</th>
              <th style={{ ...TH_STYLE, width: '74px' }}>Allotted</th>
              <th style={{ ...TH_STYLE, textAlign: 'right', width: '58px' }}>Ticket</th>
            </tr>
          </thead>
          <tbody>
            {day1Rows.map((row, idx) => (
              <tr key={`d1-${idx}`} style={{ backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                <td style={{ ...TD_STYLE, fontWeight: 700, color: '#065f46', whiteSpace: 'nowrap' }}>
                  {row.time}
                </td>
                <td style={{ ...TD_STYLE, fontWeight: 600 }}>
                  {row.activity}
                  <div style={{ fontSize: '9px', color: '#0d9488', marginTop: '1px' }}>{row.routeBadge}</div>
                </td>
                <td style={{ ...TD_STYLE, color: '#475569' }}>{row.locationNote}</td>
                <td style={{ ...TD_STYLE, color: '#475569', whiteSpace: 'nowrap' }}>{row.avgTime}</td>
                <td style={{ ...TD_STYLE, fontWeight: 700, color: '#047857', whiteSpace: 'nowrap' }}>{row.allottedTime}</td>
                <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 600 }}>
                  {row.ticketFee > 0 ? `₹${row.ticketFee}` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#064e3b', marginBottom: '6px' }}>
          Day 2 Schedule — 03:30 AM Vacate &amp; Summit Trekked by 06:00 AM ({day2Label})
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #cbd5e1' }}>
          <thead>
            <tr>
              <th style={{ ...TH_STYLE, width: '112px' }}>Clock Slot</th>
              <th style={TH_STYLE}>Stop / Activity</th>
              <th style={TH_STYLE}>Route &amp; Coordination Note</th>
              <th style={{ ...TH_STYLE, width: '62px' }}>Avg</th>
              <th style={{ ...TH_STYLE, width: '74px' }}>Allotted</th>
              <th style={{ ...TH_STYLE, textAlign: 'right', width: '58px' }}>Ticket</th>
            </tr>
          </thead>
          <tbody>
            {day2Rows.map((row, idx) => (
              <tr key={`d2-${idx}`} style={{ backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                <td style={{ ...TD_STYLE, fontWeight: 700, color: '#065f46', whiteSpace: 'nowrap' }}>
                  {row.time}
                </td>
                <td style={{ ...TD_STYLE, fontWeight: 600 }}>
                  {row.activity}
                  <div style={{ fontSize: '9px', color: '#0d9488', marginTop: '1px' }}>{row.routeBadge}</div>
                </td>
                <td style={{ ...TD_STYLE, color: '#475569' }}>{row.locationNote}</td>
                <td style={{ ...TD_STYLE, color: '#475569', whiteSpace: 'nowrap' }}>{row.avgTime}</td>
                <td style={{ ...TD_STYLE, fontWeight: 700, color: '#047857', whiteSpace: 'nowrap' }}>{row.allottedTime}</td>
                <td style={{ ...TD_STYLE, textAlign: 'right', fontWeight: 600 }}>
                  {row.ticketFee > 0 ? `₹${row.ticketFee}` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
