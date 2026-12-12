import { isSensitiveColumnHeader } from './privacy';

export type CanonicalColumnKey =
  | 'interest'
  | 'date19_20'
  | 'date21_22'
  | 'date23_24'
  | 'destinations'
  | 'day2'
  | 'transport'
  | 'accommodation'
  | 'suggestion'
  | 'name';

export interface ColumnIndexMap {
  interest: number | null;
  date19_20: number | null;
  date21_22: number | null;
  date23_24: number | null;
  destinations: number | null;
  day2: number | null;
  transport: number | null;
  accommodation: number | null;
  suggestion: number | null;
  name: number | null;
  excludedSensitiveColumns: string[];
  detectedHeaders: string[];
}

function normalizeHeaderText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\[\]()?:.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchColumnKey(rawHeader: string): CanonicalColumnKey | null {
  const norm = normalizeHeaderText(rawHeader);
  if (!norm) return null;

  if (norm.includes('interested')) return 'interest';
  if (norm.includes('19') && norm.includes('20')) return 'date19_20';
  if (norm.includes('21') && norm.includes('22')) return 'date21_22';
  if (norm.includes('23') && norm.includes('24')) return 'date23_24';
  if (norm.includes('mandatory') || norm.includes('visit places')) return 'destinations';
  if (norm.includes('day 2') || norm.includes('day2')) return 'day2';
  if (norm.includes('transport') || norm.includes('mode of transport')) return 'transport';
  if (norm.includes('accomodation') || norm.includes('accommodation')) return 'accommodation';
  if (norm.includes('write here') || norm.includes('suggestion') || norm.includes('feedback')) {
    return 'suggestion';
  }
  if (norm === 'name' || norm.startsWith('name ') || norm.includes('student name')) {
    return 'name';
  }

  return null;
}

export function detectColumns(rawHeaders: string[]): ColumnIndexMap {
  const seenKeys = new Set<CanonicalColumnKey>();
  const excludedSensitiveColumns: string[] = [];
  const detectedHeaders: string[] = [];

  const map: ColumnIndexMap = {
    interest: null,
    date19_20: null,
    date21_22: null,
    date23_24: null,
    destinations: null,
    day2: null,
    transport: null,
    accommodation: null,
    suggestion: null,
    name: null,
    excludedSensitiveColumns,
    detectedHeaders,
  };

  rawHeaders.forEach((rawHeader, index) => {
    const cleanHeader = rawHeader.replace(/\s+/g, ' ').trim();
    if (!cleanHeader) return;

    if (isSensitiveColumnHeader(cleanHeader)) {
      excludedSensitiveColumns.push(cleanHeader);
      return;
    }

    detectedHeaders.push(cleanHeader);
    const key = matchColumnKey(cleanHeader);
    if (key && !seenKeys.has(key)) {
      seenKeys.add(key);
      map[key] = index;
    }
  });

  return map;
}

export function validateColumnMap(map: ColumnIndexMap): void {
  const coreDetected = [
    map.interest,
    map.date19_20,
    map.date21_22,
    map.date23_24,
    map.destinations,
    map.day2,
    map.transport,
    map.accommodation,
  ].filter((idx) => idx !== null).length;

  if (coreDetected < 3) {
    throw new Error(
      'The spreadsheet headers do not match the expected Trip Insights survey columns. Check that you selected the right worksheet tab or GID.'
    );
  }
}
