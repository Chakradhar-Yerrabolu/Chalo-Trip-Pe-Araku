export type AppTheme = 'light' | 'blue' | 'dark';

export type PageId =
  | 'overview'
  | 'places'
  | 'dates'
  | 'destinations'
  | 'travel'
  | 'voices'
  | 'responses';

export type InterestStatus = 'Yes' | 'Maybe' | 'No' | 'Unknown';

export type AvailabilityStatus = 'Available' | 'Not Available' | 'Unknown';

export type SuggestionCategory =
  | 'Destination feedback'
  | 'Travel planning'
  | 'Transportation'
  | 'Accommodation'
  | 'Food and restaurants'
  | 'Attendance and participation'
  | 'Budget'
  | 'General suggestions';

export interface DateAvailabilityMap {
  jan19_20: AvailabilityStatus;
  jan21_22: AvailabilityStatus;
  jan23_24: AvailabilityStatus;
}

export interface StudentResponse {
  id: string;
  rowNumber: number;
  name: string;
  interest: InterestStatus;
  interestRaw: string;
  dates: DateAvailabilityMap;
  datesRaw: {
    jan19_20: string;
    jan21_22: string;
    jan23_24: string;
  };
  destinations: string[];
  destinationComment: string;
  destinationsRaw: string;
  day2: string;
  day2Raw: string;
  day2Flexible: boolean;
  transport: string;
  transportRaw: string;
  transportFlexible: boolean;
  accommodation: string[];
  accommodationRaw: string;
  suggestion: string;
  suggestionCategory: SuggestionCategory | null;
}

export interface FilterState {
  search: string;
  interest: InterestStatus | 'all';
  dateJan19_20: AvailabilityStatus | 'all';
  dateJan21_22: AvailabilityStatus | 'all';
  dateJan23_24: AvailabilityStatus | 'all';
  destination: string;
  day2: string;
  transport: string;
  accommodation: string;
}

export interface SheetConfig {
  url: string;
  spreadsheetId: string;
  gid: string;
}

export type ConnectionStatus = 'idle' | 'syncing' | 'connected' | 'error';

export interface InterestBreakdownItem {
  label: InterestStatus;
  count: number;
  percentage: number;
  color: string;
}

export interface DateMetric {
  key: keyof DateAvailabilityMap;
  label: string;
  shortLabel: string;
  available: number;
  notAvailable: number;
  unknown: number;
  total: number;
  availabilityPercentage: number;
}

export interface DateCompatibilityBucket {
  id: 'all3' | 'two' | 'one' | 'none';
  label: string;
  description: string;
  count: number;
  percentage: number;
}

export interface DestinationMetric {
  name: string;
  count: number;
  percentage: number;
  students: StudentResponse[];
}

export interface OptionMetric {
  label: string;
  count: number;
  percentage: number;
  isFlexible?: boolean;
}

export interface AccommodationComboMetric {
  label: string;
  options: string[];
  count: number;
  percentage: number;
}

export interface DynamicInsight {
  id: string;
  title: string;
  explanation: string;
  metricValue: string;
  metricLabel: string;
  category: 'dates' | 'interest' | 'destinations' | 'transport' | 'accommodation' | 'voices';
}

export interface DashboardAnalytics {
  totalResponses: number;
  interest: {
    yesCount: number;
    maybeCount: number;
    noCount: number;
    unknownCount: number;
    yesPercentage: number;
    maybePercentage: number;
    noPercentage: number;
    breakdown: InterestBreakdownItem[];
  };
  dates: {
    metrics: DateMetric[];
    mostAvailableDate: DateMetric | null;
    compatibility: DateCompatibilityBucket[];
  };
  destinations: {
    rankings: DestinationMetric[];
    totalSelections: number;
    mostPopular: DestinationMetric | null;
    leastPopular: DestinationMetric | null;
    averagePerStudent: number;
  };
  day2: {
    rankings: OptionMetric[];
    flexibleCount: number;
    flexiblePercentage: number;
    specificCount: number;
    topOption: OptionMetric | null;
  };
  transport: {
    rankings: OptionMetric[];
    flexibleCount: number;
    flexiblePercentage: number;
    specificCount: number;
    specificPercentage: number;
    topSpecificOption: OptionMetric | null;
  };
  accommodation: {
    rankings: OptionMetric[];
    totalSelections: number;
    combinations: AccommodationComboMetric[];
    mostCommonCombo: AccommodationComboMetric | null;
  };
  suggestions: {
    totalWithSuggestions: number;
    items: StudentResponse[];
    categoryCounts: Record<SuggestionCategory, number>;
  };
  insights: DynamicInsight[];
}
