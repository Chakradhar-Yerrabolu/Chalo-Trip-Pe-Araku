import {
  AccommodationComboMetric,
  DashboardAnalytics,
  DateCompatibilityBucket,
  DateMetric,
  DestinationMetric,
  DynamicInsight,
  FilterState,
  InterestBreakdownItem,
  OptionMetric,
  StudentResponse,
  SuggestionCategory,
} from '../types/dashboard';
import { ALL_SUGGESTION_CATEGORIES } from './suggestionAnalyzer';

export const INITIAL_FILTERS: FilterState = {
  search: '',
  interest: 'all',
  dateJan19_20: 'all',
  dateJan21_22: 'all',
  dateJan23_24: 'all',
  destination: 'all',
  day2: 'all',
  transport: 'all',
  accommodation: 'all',
};

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.interest !== 'all' ||
    filters.dateJan19_20 !== 'all' ||
    filters.dateJan21_22 !== 'all' ||
    filters.dateJan23_24 !== 'all' ||
    filters.destination !== 'all' ||
    filters.day2 !== 'all' ||
    filters.transport !== 'all' ||
    filters.accommodation !== 'all'
  );
}

export function filterResponses(
  responses: StudentResponse[],
  filters: FilterState
): StudentResponse[] {
  const query = filters.search.trim().toLowerCase();

  return responses.filter((student) => {
    if (filters.interest !== 'all' && student.interest !== filters.interest) {
      return false;
    }

    if (
      filters.dateJan19_20 !== 'all' &&
      student.dates.jan19_20 !== filters.dateJan19_20
    ) {
      return false;
    }

    if (
      filters.dateJan21_22 !== 'all' &&
      student.dates.jan21_22 !== filters.dateJan21_22
    ) {
      return false;
    }

    if (
      filters.dateJan23_24 !== 'all' &&
      student.dates.jan23_24 !== filters.dateJan23_24
    ) {
      return false;
    }

    if (
      filters.destination !== 'all' &&
      !student.destinations.includes(filters.destination)
    ) {
      return false;
    }

    if (filters.day2 !== 'all' && student.day2 !== filters.day2) {
      return false;
    }

    if (filters.transport !== 'all' && student.transport !== filters.transport) {
      return false;
    }

    if (
      filters.accommodation !== 'all' &&
      !student.accommodation.includes(filters.accommodation)
    ) {
      return false;
    }

    if (query) {
      const haystack = [
        student.name,
        student.suggestion,
        student.destinations.join(' '),
        student.destinationComment,
        student.day2,
        student.transport,
        student.accommodation.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function formatComboLabel(options: string[]): string {
  const hasTents = options.includes('Tents');
  const hasRoom4 = options.includes('Room (4 membered)');
  const hasRoom3 = options.includes('Room (3 membered)');

  if (hasTents && hasRoom4 && hasRoom3 && options.length === 3) {
    return 'All three options';
  }
  if (hasTents && hasRoom4 && !hasRoom3 && options.length === 2) {
    return 'Tents + 4-member room';
  }
  if (hasTents && hasRoom3 && !hasRoom4 && options.length === 2) {
    return 'Tents + 3-member room';
  }
  if (hasRoom4 && hasRoom3 && !hasTents && options.length === 2) {
    return '4-member room + 3-member room';
  }
  if (hasTents && options.length === 1) {
    return 'Tents only';
  }
  if (hasRoom4 && options.length === 1) {
    return '4-member room only';
  }
  if (hasRoom3 && options.length === 1) {
    return '3-member room only';
  }
  if (options.length === 0) {
    return 'No selection';
  }
  return options.join(' + ');
}

export function computeAnalytics(responses: StudentResponse[]): DashboardAnalytics {
  const total = responses.length;

  // 1. Interest analysis
  let yesCount = 0;
  let maybeCount = 0;
  let noCount = 0;
  let unknownCount = 0;

  for (const r of responses) {
    if (r.interest === 'Yes') yesCount++;
    else if (r.interest === 'Maybe') maybeCount++;
    else if (r.interest === 'No') noCount++;
    else unknownCount++;
  }

  const interestBreakdown: InterestBreakdownItem[] = [
    {
      label: 'Yes',
      count: yesCount,
      percentage: pct(yesCount, total),
      color: '#16A34A',
    },
    {
      label: 'Maybe',
      count: maybeCount,
      percentage: pct(maybeCount, total),
      color: '#D97706',
    },
    {
      label: 'No',
      count: noCount,
      percentage: pct(noCount, total),
      color: '#64748B',
    },
  ];
  if (unknownCount > 0) {
    interestBreakdown.push({
      label: 'Unknown',
      count: unknownCount,
      percentage: pct(unknownCount, total),
      color: '#64748B',
    });
  }

  // 2. Date availability analysis
  const dateSpecs: Array<{
    key: 'jan19_20' | 'jan21_22' | 'jan23_24';
    label: string;
    shortLabel: string;
  }> = [
    { key: 'jan19_20', label: 'Jan 19 - 20', shortLabel: 'Jan 19–20' },
    { key: 'jan21_22', label: 'Jan 21 - 22', shortLabel: 'Jan 21–22' },
    { key: 'jan23_24', label: 'Jan 23 - 24', shortLabel: 'Jan 23–24' },
  ];

  const dateMetrics: DateMetric[] = dateSpecs.map((spec) => {
    let available = 0;
    let notAvailable = 0;
    let unknown = 0;

    for (const r of responses) {
      const status = r.dates[spec.key];
      if (status === 'Available') available++;
      else if (status === 'Not Available') notAvailable++;
      else unknown++;
    }

    return {
      key: spec.key,
      label: spec.label,
      shortLabel: spec.shortLabel,
      available,
      notAvailable,
      unknown,
      total,
      availabilityPercentage: pct(available, total),
    };
  });

  const mostAvailableDate =
    dateMetrics.length > 0
      ? dateMetrics.reduce((best, curr) =>
          curr.available > best.available ? curr : best
        )
      : null;

  let all3 = 0;
  let twoDates = 0;
  let oneDate = 0;
  let zeroDates = 0;

  for (const r of responses) {
    const availCount = [
      r.dates.jan19_20,
      r.dates.jan21_22,
      r.dates.jan23_24,
    ].filter((s) => s === 'Available').length;

    if (availCount === 3) all3++;
    else if (availCount === 2) twoDates++;
    else if (availCount === 1) oneDate++;
    else zeroDates++;
  }

  const compatibility: DateCompatibilityBucket[] = [
    {
      id: 'all3',
      label: 'All 3 date windows',
      description: 'Available on Jan 19–20, Jan 21–22, and Jan 23–24',
      count: all3,
      percentage: pct(all3, total),
    },
    {
      id: 'two',
      label: 'Exactly 2 date windows',
      description: 'Available for two out of three date options',
      count: twoDates,
      percentage: pct(twoDates, total),
    },
    {
      id: 'one',
      label: 'Exactly 1 date window',
      description: 'Available for only a single date option',
      count: oneDate,
      percentage: pct(oneDate, total),
    },
    {
      id: 'none',
      label: 'Unavailable for all 3',
      description: 'Not available on any of the three proposed windows',
      count: zeroDates,
      percentage: pct(zeroDates, total),
    },
  ];

  // 3. Destinations analysis
  const destMap = new Map<string, StudentResponse[]>();
  let totalDestSelections = 0;

  for (const r of responses) {
    for (const dest of r.destinations) {
      totalDestSelections++;
      const arr = destMap.get(dest);
      if (arr) arr.push(r);
      else destMap.set(dest, [r]);
    }
  }

  const destinationRankings: DestinationMetric[] = Array.from(destMap.entries())
    .map(([name, students]) => ({
      name,
      count: students.length,
      percentage: pct(students.length, total),
      students,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const mostPopularDest = destinationRankings[0] ?? null;
  const leastPopularDest =
    destinationRankings.length > 0
      ? destinationRankings[destinationRankings.length - 1]
      : null;

  // 4. Day 2 preference analysis
  const day2Map = new Map<string, { count: number; isFlexible: boolean }>();
  let day2FlexibleCount = 0;
  let day2SpecificCount = 0;

  for (const r of responses) {
    if (r.day2Flexible) day2FlexibleCount++;
    else if (r.day2 !== 'Not specified') day2SpecificCount++;

    const prev = day2Map.get(r.day2);
    if (prev) prev.count++;
    else day2Map.set(r.day2, { count: 1, isFlexible: r.day2Flexible });
  }

  const day2Rankings: OptionMetric[] = Array.from(day2Map.entries())
    .map(([label, meta]) => ({
      label,
      count: meta.count,
      percentage: pct(meta.count, total),
      isFlexible: meta.isFlexible,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const topDay2Specific =
    day2Rankings.find((d) => !d.isFlexible && d.label !== 'Not specified') ??
    day2Rankings[0] ??
    null;

  // 5. Transport analysis
  const transportMap = new Map<string, { count: number; isFlexible: boolean }>();
  let transportFlexibleCount = 0;
  let transportSpecificCount = 0;

  for (const r of responses) {
    if (r.transportFlexible) transportFlexibleCount++;
    else if (r.transport !== 'Not specified') transportSpecificCount++;

    const prev = transportMap.get(r.transport);
    if (prev) prev.count++;
    else transportMap.set(r.transport, { count: 1, isFlexible: r.transportFlexible });
  }

  const transportRankings: OptionMetric[] = Array.from(transportMap.entries())
    .map(([label, meta]) => ({
      label,
      count: meta.count,
      percentage: pct(meta.count, total),
      isFlexible: meta.isFlexible,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const topSpecificTransport =
    transportRankings.find((t) => !t.isFlexible && t.label !== 'Not specified') ??
    null;

  // 6. Accommodation analysis
  const accomMap = new Map<string, number>();
  const comboMap = new Map<string, { options: string[]; count: number }>();
  let totalAccomSelections = 0;

  for (const r of responses) {
    for (const opt of r.accommodation) {
      totalAccomSelections++;
      accomMap.set(opt, (accomMap.get(opt) ?? 0) + 1);
    }

    const sortedOpts = [...r.accommodation].sort();
    const comboKey = sortedOpts.join(' | ');
    const prevCombo = comboMap.get(comboKey);
    if (prevCombo) prevCombo.count++;
    else comboMap.set(comboKey, { options: sortedOpts, count: 1 });
  }

  const accommodationRankings: OptionMetric[] = Array.from(accomMap.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: pct(count, total),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const accommodationCombos: AccommodationComboMetric[] = Array.from(
    comboMap.values()
  )
    .map((entry) => ({
      label: formatComboLabel(entry.options),
      options: entry.options,
      count: entry.count,
      percentage: pct(entry.count, total),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  // 7. Suggestions summary
  const suggestionItems = responses.filter((r) => r.suggestion.trim().length > 0);
  const categoryCounts = ALL_SUGGESTION_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat] = 0;
      return acc;
    },
    {} as Record<SuggestionCategory, number>
  );

  for (const item of suggestionItems) {
    if (item.suggestionCategory) {
      categoryCounts[item.suggestionCategory] =
        (categoryCounts[item.suggestionCategory] ?? 0) + 1;
    }
  }

  // 8. Deterministic Insights Engine
  const insights: DynamicInsight[] = [];

  if (total > 0) {
    if (mostAvailableDate) {
      insights.push({
        id: 'insight-date',
        title: `${mostAvailableDate.shortLabel} has the highest student availability`,
        explanation: `${mostAvailableDate.available} out of ${total} students marked themselves Available for ${mostAvailableDate.label} (${all3} students are available across all three windows).`,
        metricValue: `${mostAvailableDate.availabilityPercentage}%`,
        metricLabel: `${mostAvailableDate.available} of ${total} available`,
        category: 'dates',
      });
    }

    insights.push({
      id: 'insight-interest',
      title: `${yesCount + maybeCount} students are open to joining the trip`,
      explanation: `${yesCount} students (${pct(yesCount, total)}%) confirmed "Yes" and ${maybeCount} (${pct(maybeCount, total)}%) responded "May be", while ${noCount} declined.`,
      metricValue: `${pct(yesCount, total)}%`,
      metricLabel: `${yesCount} confirmed Yes`,
      category: 'interest',
    });

    if (mostPopularDest) {
      insights.push({
        id: 'insight-dest',
        title: `${mostPopularDest.name} leads mandatory destination selections`,
        explanation: `Selected by ${mostPopularDest.count} students (${mostPopularDest.percentage}%), averaging ${Math.round((totalDestSelections / total) * 10) / 10} destination picks per student.`,
        metricValue: `${mostPopularDest.percentage}%`,
        metricLabel: `${mostPopularDest.count} selections`,
        category: 'destinations',
      });
    }

    if (topDay2Specific) {
      insights.push({
        id: 'insight-day2',
        title: `${topDay2Specific.label} is the top specific Day 2 choice`,
        explanation: `${topDay2Specific.count} students (${topDay2Specific.percentage}%) specifically picked ${topDay2Specific.label}, while ${day2FlexibleCount} (${pct(day2FlexibleCount, total)}%) said anything is fine.`,
        metricValue: `${topDay2Specific.count}`,
        metricLabel: `${topDay2Specific.percentage}% preference`,
        category: 'destinations',
      });
    }

    if (topSpecificTransport) {
      insights.push({
        id: 'insight-transport',
        title: `${topSpecificTransport.label} leads among specific vehicle choices`,
        explanation: `${transportFlexibleCount} students (${pct(transportFlexibleCount, total)}%) are flexible ("Anything is fine"), while ${transportSpecificCount} (${pct(transportSpecificCount, total)}%) named a specific transport mode led by ${topSpecificTransport.label} (${topSpecificTransport.count}).`,
        metricValue: `${pct(transportFlexibleCount, total)}%`,
        metricLabel: `${transportFlexibleCount} flexible students`,
        category: 'transport',
      });
    }

    const topAccom = accommodationRankings[0];
    if (topAccom) {
      insights.push({
        id: 'insight-accom',
        title: `${topAccom.label} is the most selected accommodation option`,
        explanation: `Chosen by ${topAccom.count} students (${topAccom.percentage}%). The most common combination is "${accommodationCombos[0]?.label ?? topAccom.label}" (${accommodationCombos[0]?.count ?? topAccom.count} students).`,
        metricValue: `${topAccom.percentage}%`,
        metricLabel: `${topAccom.count} selections`,
        category: 'accommodation',
      });
    }
  }

  return {
    totalResponses: total,
    interest: {
      yesCount,
      maybeCount,
      noCount,
      unknownCount,
      yesPercentage: pct(yesCount, total),
      maybePercentage: pct(maybeCount, total),
      noPercentage: pct(noCount, total),
      breakdown: interestBreakdown,
    },
    dates: {
      metrics: dateMetrics,
      mostAvailableDate,
      compatibility,
    },
    destinations: {
      rankings: destinationRankings,
      totalSelections: totalDestSelections,
      mostPopular: mostPopularDest,
      leastPopular: leastPopularDest,
      averagePerStudent: total > 0 ? Math.round((totalDestSelections / total) * 10) / 10 : 0,
    },
    day2: {
      rankings: day2Rankings,
      flexibleCount: day2FlexibleCount,
      flexiblePercentage: pct(day2FlexibleCount, total),
      specificCount: day2SpecificCount,
      topOption: topDay2Specific,
    },
    transport: {
      rankings: transportRankings,
      flexibleCount: transportFlexibleCount,
      flexiblePercentage: pct(transportFlexibleCount, total),
      specificCount: transportSpecificCount,
      specificPercentage: pct(transportSpecificCount, total),
      topSpecificOption: topSpecificTransport,
    },
    accommodation: {
      rankings: accommodationRankings,
      totalSelections: totalAccomSelections,
      combinations: accommodationCombos,
      mostCommonCombo: accommodationCombos[0] ?? null,
    },
    suggestions: {
      totalWithSuggestions: suggestionItems.length,
      items: suggestionItems,
      categoryCounts,
    },
    insights,
  };
}
