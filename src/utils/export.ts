import Papa from 'papaparse';
import { DashboardAnalytics, StudentResponse } from '../types/dashboard';

function triggerCsvDownload(filename: string, rows: Array<Record<string, string | number>>): void {
  const csv = Papa.unparse(rows, {
    quotes: true,
    newline: '\r\n',
  });

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportFilteredResponsesCsv(responses: StudentResponse[]): void {
  const rows = responses.map((r) => ({
    Name: r.name,
    Interest: r.interest,
    'Jan 19-20 Availability': r.dates.jan19_20,
    'Jan 21-22 Availability': r.dates.jan21_22,
    'Jan 23-24 Availability': r.dates.jan23_24,
    'Mandatory Visit Places': r.destinations.join(', '),
    'Destination Note': r.destinationComment,
    'Day 2 Option': r.day2,
    'Preferred Transport': r.transport,
    Accommodation: r.accommodation.join(', '),
    Suggestion: r.suggestion,
    'Suggestion Category': r.suggestionCategory ?? '',
  }));

  triggerCsvDownload(`trip-insights-responses-${dateStamp()}.csv`, rows);
}

export function exportDestinationsCsv(analytics: DashboardAnalytics): void {
  const rows = analytics.destinations.rankings.map((d, index) => ({
    Rank: index + 1,
    Destination: d.name,
    'Selection Count': d.count,
    'Percentage of Filtered Students': `${d.percentage}%`,
  }));

  triggerCsvDownload(`trip-insights-destinations-${dateStamp()}.csv`, rows);
}

export function exportDateAvailabilityCsv(analytics: DashboardAnalytics): void {
  const rows = analytics.dates.metrics.map((d) => ({
    'Date Window': d.label,
    Available: d.available,
    'Not Available': d.notAvailable,
    Unspecified: d.unknown,
    'Total Responses': d.total,
    'Availability Percentage': `${d.availabilityPercentage}%`,
  }));

  triggerCsvDownload(`trip-insights-date-availability-${dateStamp()}.csv`, rows);
}

export function exportTransportCsv(analytics: DashboardAnalytics): void {
  const rows = analytics.transport.rankings.map((t, index) => ({
    Rank: index + 1,
    'Transport Option': t.label,
    Type: t.isFlexible ? 'Flexible Preference' : 'Specific Mode',
    Count: t.count,
    Percentage: `${t.percentage}%`,
  }));

  triggerCsvDownload(`trip-insights-transport-${dateStamp()}.csv`, rows);
}

export function exportAccommodationCsv(analytics: DashboardAnalytics): void {
  const rows = analytics.accommodation.rankings.map((a, index) => ({
    Rank: index + 1,
    'Accommodation Option': a.label,
    'Selection Count': a.count,
    'Percentage of Students': `${a.percentage}%`,
  }));

  triggerCsvDownload(`trip-insights-accommodation-${dateStamp()}.csv`, rows);
}

export function exportSuggestionsCsv(responses: StudentResponse[]): void {
  const rows = responses
    .filter((r) => r.suggestion.trim().length > 0)
    .map((r) => ({
      'Student Name': r.name,
      Category: r.suggestionCategory ?? 'General suggestions',
      Interest: r.interest,
      Suggestion: r.suggestion,
    }));

  triggerCsvDownload(`trip-insights-suggestions-${dateStamp()}.csv`, rows);
}
