import Papa from 'papaparse';
import {
  AvailabilityStatus,
  InterestStatus,
  StudentResponse,
} from '../types/dashboard';
import { ColumnIndexMap, detectColumns, validateColumnMap } from './columnDetector';
import { parseDestinationsCell } from './destinationParser';
import { categorizeSuggestion } from './suggestionAnalyzer';

function getCell(row: string[], index: number | null): string {
  if (index === null || index < 0 || index >= row.length) return '';
  return row[index] ?? '';
}

function normalizeSpace(val: string): string {
  return val.replace(/\s+/g, ' ').trim();
}

function normalizeInterest(raw: string): InterestStatus {
  const norm = normalizeSpace(raw).toLowerCase();
  if (norm === 'yes' || norm === 'y') return 'Yes';
  if (norm === 'may be' || norm === 'maybe' || norm === 'may-be') return 'Maybe';
  if (norm === 'no' || norm === 'n') return 'No';
  return 'Unknown';
}

function normalizeAvailability(raw: string): AvailabilityStatus {
  const norm = normalizeSpace(raw).toLowerCase();
  if (norm === 'available') return 'Available';
  if (norm === 'not available' || norm === 'unavailable' || norm === 'not_available') {
    return 'Not Available';
  }
  return 'Unknown';
}

function normalizeDay2(raw: string): { value: string; isFlexible: boolean } {
  const cleaned = normalizeSpace(raw);
  if (!cleaned) return { value: 'Not specified', isFlexible: false };
  const lower = cleaned.toLowerCase();

  if (lower.includes('vanajangi') || lower.includes('vanjangi')) {
    return { value: 'Vanajangi', isFlexible: false };
  }
  if (lower.includes('lambasinghi') || lower.includes('lambasingi')) {
    return { value: 'Lambasinghi', isFlexible: false };
  }
  if (lower.includes('balda')) {
    return { value: 'Balda Caves', isFlexible: false };
  }
  if (lower.includes('any thing is fine') || lower.includes('anything is fine')) {
    return { value: 'Anything is fine', isFlexible: true };
  }

  return { value: cleaned, isFlexible: false };
}

function normalizeTransport(raw: string): { value: string; isFlexible: boolean } {
  const cleaned = normalizeSpace(raw)
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')');
  if (!cleaned) return { value: 'Not specified', isFlexible: false };
  const lower = cleaned.toLowerCase();

  if (lower.includes('any thing is fine') || lower.includes('anything is fine')) {
    return { value: 'Anything is fine', isFlexible: true };
  }
  if (lower.includes('bus') && lower.includes('40')) {
    return { value: 'Bus (40 seater)', isFlexible: false };
  }
  if (lower.includes('tempo') && lower.includes('17')) {
    return { value: 'Tempo (17 seater)', isFlexible: false };
  }
  if (lower.includes('train')) {
    return { value: 'Train (half day gets wasted)', isFlexible: false };
  }

  return { value: cleaned, isFlexible: false };
}

function normalizeAccommodation(raw: string): string[] {
  const cleaned = normalizeSpace(raw);
  if (!cleaned) return [];

  const parts = cleaned
    .split(',')
    .map((p) => normalizeSpace(p).replace(/\(\s+/g, '(').replace(/\s+\)/g, ')'))
    .filter(Boolean);

  const unique = new Set<string>();
  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'tents' || lower === 'tent') {
      unique.add('Tents');
    } else if (lower.includes('room') && lower.includes('4')) {
      unique.add('Room (4 membered)');
    } else if (lower.includes('room') && lower.includes('3')) {
      unique.add('Room (3 membered)');
    } else {
      unique.add(part);
    }
  }

  return Array.from(unique);
}

export interface ParsedSheetResult {
  responses: StudentResponse[];
  columnMap: ColumnIndexMap;
}

export function parseSurveyCsv(csvText: string): ParsedSheetResult {
  const parsed = Papa.parse<string[]>(csvText, {
    header: false,
    skipEmptyLines: false,
  });

  if (parsed.errors && parsed.errors.length > 0) {
    const fatalError = parsed.errors.find(
      (e) => e.type === 'Quotes' || e.type === 'FieldMismatch'
    );
    if (fatalError && parsed.data.length === 0) {
      throw new Error('Could not parse the spreadsheet CSV format cleanly.');
    }
  }

  const rows = parsed.data;
  if (!rows || rows.length === 0) {
    throw new Error('The spreadsheet contains no rows.');
  }

  // Locate first non-empty header row
  const headerIndex = rows.findIndex((r) => r.some((cell) => normalizeSpace(cell).length > 0));
  if (headerIndex === -1) {
    throw new Error('No column headers were found in the spreadsheet.');
  }

  const headerRow = rows[headerIndex];
  const columnMap = detectColumns(headerRow);
  validateColumnMap(columnMap);

  const responses: StudentResponse[] = [];
  let responseOrder = 0;

  for (let i = headerIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;

    const interestRaw = getCell(row, columnMap.interest);
    const jan19Raw = getCell(row, columnMap.date19_20);
    const jan21Raw = getCell(row, columnMap.date21_22);
    const jan23Raw = getCell(row, columnMap.date23_24);
    const destinationsRaw = getCell(row, columnMap.destinations);
    const day2Raw = getCell(row, columnMap.day2);
    const transportRaw = getCell(row, columnMap.transport);
    const accommodationRaw = getCell(row, columnMap.accommodation);
    const suggestionRaw = getCell(row, columnMap.suggestion);
    const nameRaw = getCell(row, columnMap.name);

    const hasAnyContent = [
      interestRaw,
      jan19Raw,
      jan21Raw,
      jan23Raw,
      destinationsRaw,
      day2Raw,
      transportRaw,
      accommodationRaw,
      suggestionRaw,
      nameRaw,
    ].some((val) => normalizeSpace(val).length > 0);

    if (!hasAnyContent) continue;

    responseOrder += 1;
    const cleanName = normalizeSpace(nameRaw) || `Student #${responseOrder}`;
    const parsedDest = parseDestinationsCell(destinationsRaw);
    const day2Norm = normalizeDay2(day2Raw);
    const transportNorm = normalizeTransport(transportRaw);
    const accommodationList = normalizeAccommodation(accommodationRaw);

    // Preserve exact wording, punctuation, and line breaks for written suggestions
    const hasSuggestion = suggestionRaw.trim().length > 0;
    const suggestionText = hasSuggestion ? suggestionRaw.replace(/^\n+|\n+$/g, '') : '';

    responses.push({
      id: `response-${responseOrder}`,
      rowNumber: responseOrder,
      name: cleanName,
      interest: normalizeInterest(interestRaw),
      interestRaw: normalizeSpace(interestRaw),
      dates: {
        jan19_20: normalizeAvailability(jan19Raw),
        jan21_22: normalizeAvailability(jan21Raw),
        jan23_24: normalizeAvailability(jan23Raw),
      },
      datesRaw: {
        jan19_20: normalizeSpace(jan19Raw),
        jan21_22: normalizeSpace(jan21Raw),
        jan23_24: normalizeSpace(jan23Raw),
      },
      destinations: parsedDest.destinations,
      destinationComment: parsedDest.comment,
      destinationsRaw: normalizeSpace(destinationsRaw),
      day2: day2Norm.value,
      day2Raw: normalizeSpace(day2Raw),
      day2Flexible: day2Norm.isFlexible,
      transport: transportNorm.value,
      transportRaw: normalizeSpace(transportRaw),
      transportFlexible: transportNorm.isFlexible,
      accommodation: accommodationList,
      accommodationRaw: normalizeSpace(accommodationRaw),
      suggestion: suggestionText,
      suggestionCategory: hasSuggestion ? categorizeSuggestion(suggestionText) : null,
    });
  }

  return { responses, columnMap };
}
