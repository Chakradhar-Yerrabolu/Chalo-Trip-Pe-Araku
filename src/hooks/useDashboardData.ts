import { useMemo } from 'react';
import { FilterState, StudentResponse } from '../types/dashboard';
import { computeAnalytics, filterResponses } from '../utils/analytics';

export function useDashboardData(
  allResponses: StudentResponse[],
  filters: FilterState
) {
  const filteredResponses = useMemo(
    () => filterResponses(allResponses, filters),
    [allResponses, filters]
  );

  const analytics = useMemo(
    () => computeAnalytics(filteredResponses),
    [filteredResponses]
  );

  const filterOptions = useMemo(() => {
    const destinations = new Set<string>();
    const day2Options = new Set<string>();
    const transportOptions = new Set<string>();
    const accommodationOptions = new Set<string>();

    for (const r of allResponses) {
      r.destinations.forEach((d) => destinations.add(d));
      if (r.day2 && r.day2 !== 'Not specified') day2Options.add(r.day2);
      if (r.transport && r.transport !== 'Not specified') {
        transportOptions.add(r.transport);
      }
      r.accommodation.forEach((a) => accommodationOptions.add(a));
    }

    return {
      destinations: Array.from(destinations).sort((a, b) => a.localeCompare(b)),
      day2Options: Array.from(day2Options).sort((a, b) => a.localeCompare(b)),
      transportOptions: Array.from(transportOptions).sort((a, b) =>
        a.localeCompare(b)
      ),
      accommodationOptions: Array.from(accommodationOptions).sort((a, b) =>
        a.localeCompare(b)
      ),
    };
  }, [allResponses]);

  return {
    filteredResponses,
    analytics,
    filterOptions,
  };
}
