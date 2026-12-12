import { useCallback, useState } from 'react';
import { FilterState } from '../types/dashboard';
import { hasActiveFilters, INITIAL_FILTERS } from '../utils/analytics';

export function useFilters() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  const setFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
    filters,
    setFilter,
    resetFilters,
    isFiltered: hasActiveFilters(filters),
  };
}
