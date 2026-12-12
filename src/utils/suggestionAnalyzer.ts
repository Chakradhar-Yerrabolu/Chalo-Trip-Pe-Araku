import { SuggestionCategory } from '../types/dashboard';

interface CategoryRule {
  category: SuggestionCategory;
  patterns: RegExp[];
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    category: 'Attendance and participation',
    patterns: [
      /\batt[ae]nd[ae]nce\b/i,
      /\bfaculty\b/i,
      /\beveryone\b/i,
      /\bmake all\b/i,
      /\bparticipat/i,
      /\bjoin\b/i,
      /\bclassmates\b/i,
    ],
  },
  {
    category: 'Food and restaurants',
    patterns: [
      /\brestaurant/i,
      /\bfood\b/i,
      /\bmeal/i,
      /\bdinner\b/i,
      /\blunch\b/i,
      /\bbreakfast\b/i,
      /\bsnack/i,
      /\bveg\b/i,
      /\bnon[-\s]?veg\b/i,
      /\beat\b/i,
    ],
  },
  {
    category: 'Budget',
    patterns: [
      /\bbudget\b/i,
      /\bcost\b/i,
      /\bprice\b/i,
      /\bmoney\b/i,
      /\bexpense/i,
      /\bexpensive\b/i,
      /\bcheap\b/i,
      /\bfee\b/i,
      /\brupees\b/i,
      /₹/,
      /\bper head\b/i,
    ],
  },
  {
    category: 'Transportation',
    patterns: [
      /\bbus\b/i,
      /\btempo\b/i,
      /\btrain\b/i,
      /\bseater\b/i,
      /\bvehicle/i,
      /\btransport/i,
      /\bdriver\b/i,
      /\bcab\b/i,
    ],
  },
  {
    category: 'Accommodation',
    patterns: [
      /\btent/i,
      /\broom/i,
      /\bstay\b/i,
      /\bhotel/i,
      /\bresort/i,
      /\baccom+odation/i,
      /\bcamp/i,
      /\bsleep/i,
    ],
  },
  {
    category: 'Travel planning',
    patterns: [
      /\bduration\b/i,
      /\bitinerary\b/i,
      /\bschedule\b/i,
      /\brealistic plan\b/i,
      /\btime to cover\b/i,
      /\bjan\s*\d+/i,
      /\bdate\b/i,
      /\bday\s*[12]\b/i,
      /\btravel between\b/i,
      /\btiming/i,
    ],
  },
  {
    category: 'Destination feedback',
    patterns: [
      /\bvan[a]?jangi\b/i,
      /\blambasing[h]?i\b/i,
      /\bborra\b/i,
      /\bkatik[ai]\b/i,
      /\bchaparai\b/i,
      /\bbalda\b/i,
      /\bdestination/i,
      /\bplaces?\b/i,
      /\bwaterfall/i,
      /\bmountain/i,
      /\bforest/i,
      /\bfog\b/i,
      /\bmisty\b/i,
      /\bcrowded\b/i,
      /\bfootfall\b/i,
      /\bsunrise\b/i,
      /\btrek/i,
      /\broutings?\b/i,
      /\bouting\b/i,
      /\broads?\b/i,
    ],
  },
];

export const ALL_SUGGESTION_CATEGORIES: SuggestionCategory[] = [
  'Destination feedback',
  'Travel planning',
  'Transportation',
  'Accommodation',
  'Food and restaurants',
  'Attendance and participation',
  'Budget',
  'General suggestions',
];

export function categorizeSuggestion(text: string): SuggestionCategory | null {
  if (!text || !text.trim()) {
    return null;
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((regex) => regex.test(text))) {
      return rule.category;
    }
  }

  return 'General suggestions';
}
