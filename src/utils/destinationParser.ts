const CANONICAL_DESTINATIONS: Array<{ canonical: string; aliases: string[] }> = [
  {
    canonical: 'Katika Waterfalls',
    aliases: ['katika waterfalls', 'katika waterfall', 'katiki waterfalls', 'katiki waterfall'],
  },
  {
    canonical: 'Borra Caves',
    aliases: ['borra caves', 'borra cave'],
  },
  {
    canonical: 'Chocolate Factory',
    aliases: ['chocolate factory'],
  },
  {
    canonical: 'Pinery Garden',
    aliases: ['pinery garden', 'pine garden', 'pinery gardens'],
  },
  {
    canonical: 'Wooden Bridge',
    aliases: ['wooden bridge'],
  },
  {
    canonical: 'Chaparai Waterfalls',
    aliases: ['chaparai waterfalls', 'chaparai waterfall', 'chaparai'],
  },
  {
    canonical: 'Padmapuram Gardens',
    aliases: ['padmapuram gardens', 'padmapuram garden'],
  },
  {
    canonical: 'Tribal Museum',
    aliases: ['tribal museum'],
  },
  {
    canonical: 'Coffee Plantations',
    aliases: ['coffee plantations', 'coffee plantation'],
  },
  {
    canonical: 'View Points',
    aliases: ['view points', 'view point', 'viewpoints', 'viewpoint'],
  },
  {
    canonical: 'Balda Caves',
    aliases: ['balda caves', 'balda cave'],
  },
  {
    canonical: 'Sunflower Spot',
    aliases: ['sunflower spot', 'sunflower spots'],
  },
  {
    canonical: 'Hot Air Balloon',
    aliases: ['hot air balloon', 'hot air baloon'],
  },
];

const ALIAS_LOOKUP = new Map<string, string>();
for (const entry of CANONICAL_DESTINATIONS) {
  for (const alias of entry.aliases) {
    ALIAS_LOOKUP.set(alias, entry.canonical);
  }
}

function toTitleCase(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function looksLikeCommentary(segment: string): boolean {
  const wordCount = segment.split(/\s+/).filter(Boolean).length;
  if (segment.length > 42 || wordCount > 5) return true;
  if (/[.!?]/.test(segment)) return true;
  const lower = segment.toLowerCase();
  const sentenceCues = [
    'there is',
    'guys',
    'might be',
    'if a ',
    'possible',
    'either ',
    'nothing in',
    'became',
    'because',
    'prefer ',
    'please ',
  ];
  return sentenceCues.some((cue) => lower.includes(cue));
}

export interface ParsedDestinationsResult {
  destinations: string[];
  comment: string;
}

export function parseDestinationsCell(rawCell: string): ParsedDestinationsResult {
  const cleaned = rawCell.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { destinations: [], comment: '' };
  }

  const rawSegments = cleaned
    .split(',')
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const uniqueDestinations = new Set<string>();
  const commentParts: string[] = [];
  let inTrailingComment = false;

  for (const segment of rawSegments) {
    const lookupKey = segment.toLowerCase().replace(/[.!?]+$/g, '').trim();
    const canonical = ALIAS_LOOKUP.get(lookupKey);

    if (canonical && !inTrailingComment) {
      uniqueDestinations.add(canonical);
      continue;
    }

    if (inTrailingComment || looksLikeCommentary(segment)) {
      inTrailingComment = true;
      commentParts.push(segment);
      continue;
    }

    // Short unknown/custom destination: normalize capitalization and preserve it
    if (canonical) {
      uniqueDestinations.add(canonical);
    } else {
      uniqueDestinations.add(toTitleCase(segment));
    }
  }

  return {
    destinations: Array.from(uniqueDestinations),
    comment: commentParts.join(', '),
  };
}
