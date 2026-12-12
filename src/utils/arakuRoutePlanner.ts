export interface ArakuPlaceDefinition {
  id: string;
  name: string;
  matchKeyword: string;
  defaultFee: number;
  distanceKm: number;
  corridorOrder: number;
  driveFromClusterMins: number;
  avgMins: number;
  allottedMins: number;
  bestTimeLabel: string;
  routePhase: 'morning' | 'afternoon' | 'evening';
  routeNote: string;
  budgetSaverDefault: boolean;
}

export const ARAKU_PLACES: ArakuPlaceDefinition[] = [
  {
    id: 'galikonda',
    name: 'View Points (Galikonda & Ananthagiri)',
    matchKeyword: 'view',
    defaultFee: 10,
    distanceKm: 85,
    corridorOrder: 1,
    driveFromClusterMins: 15,
    avgMins: 25,
    allottedMins: 40,
    bestTimeLabel: 'Early Morning Mist',
    routePhase: 'morning',
    routeNote: 'Morning valley mist & clear visibility right after Ananthagiri breakfast',
    budgetSaverDefault: true,
  },
  {
    id: 'borra',
    name: 'Borra Caves',
    matchKeyword: 'borra',
    defaultFee: 60,
    distanceKm: 90,
    corridorOrder: 2,
    driveFromClusterMins: 15,
    avgMins: 60,
    allottedMins: 90,
    bestTimeLabel: 'Morning Low-Crowd',
    routePhase: 'morning',
    routeNote: 'APTDC entry ₹60; morning slot beats midday tour bus queues & cave steps stay cool',
    budgetSaverDefault: true,
  },
  {
    id: 'katika',
    name: 'Katika Waterfalls',
    matchKeyword: 'katika',
    defaultFee: 270,
    distanceKm: 95,
    corridorOrder: 3,
    driveFromClusterMins: 15,
    avgMins: 65,
    allottedMins: 95,
    bestTimeLabel: 'Morning Jeep & Trek',
    routePhase: 'morning',
    routeNote: 'Shared jeep (₹250/head) + ₹20 entry right beside Borra Caves; safe daylight hike',
    budgetSaverDefault: false,
  },
  {
    id: 'wooden_bridge',
    name: 'Wooden Bridge (Kothaguda)',
    matchKeyword: 'wooden',
    defaultFee: 20,
    distanceKm: 102,
    corridorOrder: 4,
    driveFromClusterMins: 15,
    avgMins: 20,
    allottedMins: 35,
    bestTimeLabel: 'Mid-Morning En Route',
    routePhase: 'morning',
    routeNote: 'Directly along Borra–Araku highway (0 km detour)',
    budgetSaverDefault: true,
  },
  {
    id: 'pinery',
    name: 'Pinery Garden',
    matchKeyword: 'pinery',
    defaultFee: 10,
    distanceKm: 108,
    corridorOrder: 5,
    driveFromClusterMins: 10,
    avgMins: 20,
    allottedMins: 35,
    bestTimeLabel: 'Pre-Lunch Shade',
    routePhase: 'morning',
    routeNote: 'Tall pine shade & group photos just before entering Araku town for 2-hr lunch',
    budgetSaverDefault: true,
  },
  {
    id: 'sunflower',
    name: 'Sunflower Spot',
    matchKeyword: 'sunflower',
    defaultFee: 20,
    distanceKm: 113,
    corridorOrder: 6,
    driveFromClusterMins: 10,
    avgMins: 20,
    allottedMins: 30,
    bestTimeLabel: 'Post-Lunch Bright Light',
    routePhase: 'afternoon',
    routeNote: 'Seasonal roadside bloom along Araku approach; quick 30m coordinated stop',
    budgetSaverDefault: true,
  },
  {
    id: 'padmapuram',
    name: 'Padmapuram Gardens',
    matchKeyword: 'padmapuram',
    defaultFee: 60,
    distanceKm: 116,
    corridorOrder: 7,
    driveFromClusterMins: 10,
    avgMins: 40,
    allottedMins: 60,
    bestTimeLabel: 'Afternoon Shaded Walk',
    routePhase: 'afternoon',
    routeNote: 'Botanical walk & tree-top huts (₹60 entry); shaded afternoon stroll',
    budgetSaverDefault: true,
  },
  {
    id: 'tribal_museum',
    name: 'Tribal Museum',
    matchKeyword: 'tribal',
    defaultFee: 20,
    distanceKm: 117,
    corridorOrder: 8,
    driveFromClusterMins: 5,
    avgMins: 30,
    allottedMins: 45,
    bestTimeLabel: 'Afternoon Indoor Gallery',
    routePhase: 'afternoon',
    routeNote: 'Central Araku town stop; 2 mins walk from Coffee Museum',
    budgetSaverDefault: true,
  },
  {
    id: 'coffee_museum',
    name: 'Coffee Museum & Plantations',
    matchKeyword: 'coffee',
    defaultFee: 10,
    distanceKm: 118,
    corridorOrder: 9,
    driveFromClusterMins: 5,
    avgMins: 25,
    allottedMins: 40,
    bestTimeLabel: 'Evening Tea-Time Refresh',
    routePhase: 'afternoon',
    routeNote: 'Pairs zero-transit with Tribal Museum; ideal afternoon filter coffee break',
    budgetSaverDefault: true,
  },
  {
    id: 'chocolate',
    name: 'Chocolate Factory',
    matchKeyword: 'chocolate',
    defaultFee: 0,
    distanceKm: 118.5,
    corridorOrder: 10,
    driveFromClusterMins: 5,
    avgMins: 15,
    allottedMins: 25,
    bestTimeLabel: 'Evening Snack Stop',
    routePhase: 'afternoon',
    routeNote: 'Free entry right next to Coffee Museum; handmade Araku chocolates & snacks',
    budgetSaverDefault: true,
  },
  {
    id: 'balloon',
    name: 'Hot Air Balloon',
    matchKeyword: 'balloon',
    defaultFee: 1200,
    distanceKm: 122,
    corridorOrder: 11,
    driveFromClusterMins: 10,
    avgMins: 30,
    allottedMins: 50,
    bestTimeLabel: 'Calm Late-Afternoon Wind',
    routePhase: 'evening',
    routeNote: 'Optional tethered balloon near valley grounds (₹1,200/head add-on)',
    budgetSaverDefault: false,
  },
  {
    id: 'balda_caves',
    name: 'Balda Caves',
    matchKeyword: 'balda',
    defaultFee: 20,
    distanceKm: 124,
    corridorOrder: 12,
    driveFromClusterMins: 10,
    avgMins: 30,
    allottedMins: 45,
    bestTimeLabel: 'Late Afternoon Trail',
    routePhase: 'evening',
    routeNote: 'Compact limestone cave trail along western loop before Chaparai',
    budgetSaverDefault: false,
  },
  {
    id: 'chaparai',
    name: 'Chaparai Water Cascade',
    matchKeyword: 'chaparai',
    defaultFee: 10,
    distanceKm: 128,
    corridorOrder: 13,
    driveFromClusterMins: 15,
    avgMins: 45,
    allottedMins: 70,
    bestTimeLabel: 'Golden Hour / Sunset',
    routePhase: 'evening',
    routeNote: 'Cool evening rock-stream cascade before 20-min return to 8:00 PM check-in',
    budgetSaverDefault: true,
  },
];

export type ComboPresetId = 'balanced' | 'saver' | 'adventure' | 'express' | 'custom';

export interface ComboStrategySpec {
  id: Exclude<ComboPresetId, 'custom'>;
  name: string;
  tagline: string;
  badge: string;
  placeIds: string[];
}

export const COMBO_STRATEGIES: ComboStrategySpec[] = [
  {
    id: 'balanced',
    name: 'Balanced Favorites Combo',
    tagline: 'Top student picks along highway corridor; finishes comfortably by 8:00 PM',
    badge: 'Recommended',
    placeIds: [
      'galikonda',
      'borra',
      'wooden_bridge',
      'pinery',
      'padmapuram',
      'tribal_museum',
      'coffee_museum',
      'chaparai',
    ],
  },
  {
    id: 'saver',
    name: 'Budget & Time-Saver Combo',
    tagline: '9 high-value Araku stops; skips high-fee add-ons for lowest cost',
    badge: 'Best Budget',
    placeIds: [
      'galikonda',
      'borra',
      'wooden_bridge',
      'pinery',
      'padmapuram',
      'tribal_museum',
      'coffee_museum',
      'chocolate',
      'chaparai',
    ],
  },
  {
    id: 'adventure',
    name: 'Waterfalls & Caves Combo',
    tagline: 'Includes Katika jeep waterfall hike, Borra Caves, Balda Caves & Chaparai',
    badge: 'Nature Trek',
    placeIds: [
      'galikonda',
      'borra',
      'katika',
      'wooden_bridge',
      'padmapuram',
      'tribal_museum',
      'balda_caves',
      'chaparai',
    ],
  },
  {
    id: 'express',
    name: 'Relaxed Top-6 Express',
    tagline: 'Unhurried pace with extra group photography buffers & earliest check-in',
    badge: 'Unhurried',
    placeIds: [
      'galikonda',
      'borra',
      'padmapuram',
      'tribal_museum',
      'coffee_museum',
      'chaparai',
    ],
  },
];

export interface DynamicScheduleRow {
  day: 'Day 1' | 'Day 2';
  time: string;
  activity: string;
  routeBadge: string;
  locationNote: string;
  avgTime: string;
  allottedTime: string;
  avgMins: number;
  allottedMins: number;
  ticketFee: number;
  rowType: 'transit' | 'meal' | 'spot' | 'lodging';
}

export interface ChronologicalPlanResult {
  rows: DynamicScheduleRow[];
  totalSightseeingAvgMins: number;
  totalSightseeingAllottedMins: number;
  totalBufferAddedMins: number;
  estimatedCheckInTime: string;
  estimatedCheckInMins: number;
  fitsBeforeTargetCheckIn: boolean;
  estimatedReturnTime: string;
}

export function formatClockMins(totalMinutesFromMidnight: number): string {
  const wrapped = ((Math.round(totalMinutesFromMidnight) % 1440) + 1440) % 1440;
  const hrs24 = Math.floor(wrapped / 60);
  const mins = wrapped % 60;
  const period = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function formatDurationLabel(mins: number): string {
  if (mins <= 0) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h} hr${h > 1 ? 's' : ''}`;
  return `${m} mins`;
}

export interface BuildPlanInput {
  selectedPlaces: ArakuPlaceDefinition[];
  placeFees: Record<string, number>;
  transportLabel: string;
  stayLabel: string;
  day2Label: string;
  day2Fee: number;
  foodDay1Breakfast: number;
  foodDay1Lunch: number;
  foodDay1Dinner: number;
  foodDay2Breakfast: number;
  foodDay2Lunch: number;
  campfirePerStudent: number;
}

export function buildChronologicalItinerary(
  input: BuildPlanInput
): ChronologicalPlanResult {
  const ordered = [...input.selectedPlaces].sort(
    (a, b) => a.corridorOrder - b.corridorOrder
  );

  // Split spots into Morning/Pre-Lunch vs Afternoon/Evening by corridor & lunch target (~12:45 PM)
  const morningSpots: ArakuPlaceDefinition[] = [];
  const afternoonSpots: ArakuPlaceDefinition[] = [];

  // 05:00 AM campus departure + 120m ghat highway drive = 07:00 AM breakfast
  // Breakfast = 60 mins allotted (35 mins avg eat + 25m group buffer) => 08:00 AM finish
  let cursor = 5 * 60; // 300 = 05:00 AM
  const rows: DynamicScheduleRow[] = [];

  rows.push({
    day: 'Day 1',
    time: `${formatClockMins(cursor)} – ${formatClockMins(cursor + 120)}`,
    activity: 'Campus Departure → Ananthagiri Ghat Ascent',
    routeBadge: '0 → 78 km · Transit',
    locationNote: `Board ${input.transportLabel}; 05:00 AM departure avoids daytime Ghat traffic`,
    avgTime: '1h 50m',
    allottedTime: '2 hrs',
    avgMins: 110,
    allottedMins: 120,
    ticketFee: 0,
    rowType: 'transit',
  });
  cursor += 120; // 07:00 AM

  // Generous 1 hr Breakfast (60m allotted vs 35m avg)
  rows.push({
    day: 'Day 1',
    time: `${formatClockMins(cursor)} – ${formatClockMins(cursor + 60)}`,
    activity: 'Group Breakfast & Freshen Up (Ananthagiri Foothills)',
    routeBadge: '78 km · Meal (1 hr)',
    locationNote: `Allocated full 1 hour (35m avg + 25m group coordination) · Budget ₹${input.foodDay1Breakfast}/student`,
    avgTime: '35 mins',
    allottedTime: '1 hr (60m)',
    avgMins: 35,
    allottedMins: 60,
    ticketFee: 0,
    rowType: 'meal',
  });
  cursor += 60; // 08:00 AM

  let morningClock = cursor;
  for (const place of ordered) {
    if (
      place.routePhase === 'morning' &&
      morningClock + place.driveFromClusterMins + place.allottedMins <= 13 * 60 + 20
    ) {
      morningSpots.push(place);
      morningClock += place.driveFromClusterMins + place.allottedMins;
    } else {
      afternoonSpots.push(place);
    }
  }

  let totalAvgSight = 0;
  let totalAllottedSight = 0;

  for (const place of morningSpots) {
    cursor += place.driveFromClusterMins;
    const start = cursor;
    const end = start + place.allottedMins;
    const fee = input.placeFees[place.id] ?? place.defaultFee;
    totalAvgSight += place.avgMins;
    totalAllottedSight += place.allottedMins;

    rows.push({
      day: 'Day 1',
      time: `${formatClockMins(start)} – ${formatClockMins(end)}`,
      activity: place.name,
      routeBadge: `${place.distanceKm} km · ${place.bestTimeLabel}`,
      locationNote: `${place.routeNote} (+${place.allottedMins - place.avgMins}m buffer)`,
      avgTime: formatDurationLabel(place.avgMins),
      allottedTime: formatDurationLabel(place.allottedMins),
      avgMins: place.avgMins,
      allottedMins: place.allottedMins,
      ticketFee: fee,
      rowType: 'spot',
    });
    cursor = end;
  }

  // Ensure Lunch sits in a natural lunch window (>= 12:30 PM) with 10 min town transfer
  cursor = Math.max(cursor + 10, 12 * 60 + 30);

  // Generous 2 hrs Lunch (120m allotted vs 55m avg)
  rows.push({
    day: 'Day 1',
    time: `${formatClockMins(cursor)} – ${formatClockMins(cursor + 120)}`,
    activity: 'Araku Valley Group Lunch & Midday Rest',
    routeBadge: '115 km · Meal (2 hrs)',
    locationNote: `Allocated full 2 hours (55m avg meal + 65m buffer for group serving, washrooms & rest) · ₹${input.foodDay1Lunch}/student`,
    avgTime: '55 mins',
    allottedTime: '2 hrs (120m)',
    avgMins: 55,
    allottedMins: 120,
    ticketFee: 0,
    rowType: 'meal',
  });
  cursor += 120;

  for (const place of afternoonSpots) {
    cursor += place.driveFromClusterMins;
    const start = cursor;
    const end = start + place.allottedMins;
    const fee = input.placeFees[place.id] ?? place.defaultFee;
    totalAvgSight += place.avgMins;
    totalAllottedSight += place.allottedMins;

    rows.push({
      day: 'Day 1',
      time: `${formatClockMins(start)} – ${formatClockMins(end)}`,
      activity: place.name,
      routeBadge: `${place.distanceKm} km · ${place.bestTimeLabel}`,
      locationNote: `${place.routeNote} (+${place.allottedMins - place.avgMins}m buffer)`,
      avgTime: formatDurationLabel(place.avgMins),
      allottedTime: formatDurationLabel(place.allottedMins),
      avgMins: place.avgMins,
      allottedMins: place.allottedMins,
      ticketFee: fee,
      rowType: 'spot',
    });
    cursor = end;
  }

  // Return transit from final afternoon/evening spot to Araku stay (~20m)
  const rawArrivalAtStay = cursor + 20;
  const checkInMins = Math.max(rawArrivalAtStay, 20 * 60); // Anchored around 08:00 PM
  const fitsBeforeTargetCheckIn = rawArrivalAtStay <= 20 * 60 + 15;

  rows.push({
    day: 'Day 1',
    time: `${formatClockMins(checkInMins)} – ${formatClockMins(checkInMins + 60)}`,
    activity: `Check-in to ${input.stayLabel} + Group Dinner`,
    routeBadge: '1 Night Stay · 117 km',
    locationNote: `Single-night check-in saves 50% room rent · Dinner ₹${input.foodDay1Dinner}/student before campfire night`,
    avgTime: '45 mins',
    allottedTime: '1 hr (60m)',
    avgMins: 45,
    allottedMins: 60,
    ticketFee: 0,
    rowType: 'lodging',
  });

  // 1-Hour Musical Night with Campfire right after Dinner
  const campfireStart = checkInMins + 60;
  rows.push({
    day: 'Day 1',
    time: `${formatClockMins(campfireStart)} – ${formatClockMins(campfireStart + 60)}`,
    activity: '1-Hr Musical Night & Group Campfire',
    routeBadge: 'Bonfire & Acoustic Music · 1 hr',
    locationNote: `Warm Araku bonfire, group singing & games (${input.campfirePerStudent > 0 ? `₹${input.campfirePerStudent}/student setup` : 'included in stay'}); lights out strictly at 10:00 PM for 03:30 AM trek wake-up`,
    avgTime: '50 mins',
    allottedTime: '1 hr (60m)',
    avgMins: 50,
    allottedMins: 60,
    ticketFee: input.campfirePerStudent,
    rowType: 'lodging',
  });

  // Day 2: Must already be trekked to summit by 06:00 AM!
  // 03:30 AM Wake Up & Vacate -> 04:00 AM Transfer -> 04:45 AM-06:00 AM Dawn Trek -> Summit by 06:00 AM
  let d2Cursor = 3 * 60 + 30; // 03:30 AM
  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 30)}`,
    activity: 'Wake Up Early, Pack Bags & Vacate Rooms',
    routeBadge: 'Early Checkout · 03:30 AM',
    locationNote: 'Vacate rooms completely (strictly 1-night stay) & load bags onto vehicle before dawn drive',
    avgTime: '20 mins',
    allottedTime: '30 mins',
    avgMins: 20,
    allottedMins: 30,
    ticketFee: 0,
    rowType: 'lodging',
  });
  d2Cursor += 30; // 04:00 AM

  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 45)}`,
    activity: `Dawn Transfer to ${input.day2Label} Foothills`,
    routeBadge: 'Pre-Dawn Drive · 45m',
    locationNote: 'Reach hill base / jeep drop-off before 04:45 AM so the uphill trek begins on schedule',
    avgTime: '35 mins',
    allottedTime: '45 mins',
    avgMins: 35,
    allottedMins: 45,
    ticketFee: 0,
    rowType: 'transit',
  });
  d2Cursor += 45; // 04:45 AM

  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 75)}`,
    activity: `Pre-Dawn Hike → Summit Reached by 06:00 AM`,
    routeBadge: 'Already Trekked by 06:00 AM',
    locationNote: 'Torch-lit group ascent (20m coordination margin built in) so everyone settles atop peak before 06:00 AM',
    avgTime: '55 mins',
    allottedTime: '1h 15m',
    avgMins: 55,
    allottedMins: 75,
    ticketFee: input.day2Fee,
    rowType: 'spot',
  });
  d2Cursor += 75; // 06:00 AM

  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 90)}`,
    activity: `Sunrise Sea-of-Clouds Viewing & Descent: ${input.day2Label}`,
    routeBadge: '06:00 AM Summit Window',
    locationNote: 'Golden hour cloud-bed photos at 06:00 AM peak + relaxed group descent back to vehicle by 07:30 AM',
    avgTime: '1 hr',
    allottedTime: '1h 30m',
    avgMins: 60,
    allottedMins: 90,
    ticketFee: 0,
    rowType: 'spot',
  });
  d2Cursor += 90; // 07:30 AM

  // Day 2 Breakfast = 1 hr (60m)
  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 60)}`,
    activity: 'Morning Hot Breakfast & Araku Filter Coffee',
    routeBadge: 'Meal (1 hr)',
    locationNote: `Allocated full 1 hour (35m avg + 25m group coordination) · Budget ₹${input.foodDay2Breakfast}/student`,
    avgTime: '35 mins',
    allottedTime: '1 hr (60m)',
    avgMins: 35,
    allottedMins: 60,
    ticketFee: 0,
    rowType: 'meal',
  });
  d2Cursor += 60; // 08:30 AM

  // Downhill scenic drive (2.5 hrs)
  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 150)}`,
    activity: 'Downhill Ghat Descent → Highway Rest Stop',
    routeBadge: 'Return Transit',
    locationNote: 'Relaxed daytime descent with quick washroom/water break midway',
    avgTime: '2h 10m',
    allottedTime: '2h 30m',
    avgMins: 130,
    allottedMins: 150,
    ticketFee: 0,
    rowType: 'transit',
  });
  d2Cursor += 150; // 11:00 AM

  // Day 2 Return Lunch = 2 hrs (120m)
  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 120)}`,
    activity: 'Return Highway Group Lunch & Rest',
    routeBadge: 'Meal (2 hrs)',
    locationNote: `Allocated full 2 hours (55m avg meal + 65m rest & regrouping buffer) · Budget ₹${input.foodDay2Lunch}/student`,
    avgTime: '55 mins',
    allottedTime: '2 hrs (120m)',
    avgMins: 55,
    allottedMins: 120,
    ticketFee: 0,
    rowType: 'meal',
  });
  d2Cursor += 120; // 01:00 PM

  rows.push({
    day: 'Day 2',
    time: `${formatClockMins(d2Cursor)} – ${formatClockMins(d2Cursor + 120)}`,
    activity: 'Final Return Leg → Campus / Drop-off Point',
    routeBadge: 'Trip Complete',
    locationNote: 'Arrive safely back at campus by 03:00 PM with comfortable evening margin',
    avgTime: '1h 45m',
    allottedTime: '2 hrs',
    avgMins: 105,
    allottedMins: 120,
    ticketFee: 0,
    rowType: 'transit',
  });
  const estimatedReturnTime = formatClockMins(d2Cursor + 120);

  return {
    rows,
    totalSightseeingAvgMins: totalAvgSight,
    totalSightseeingAllottedMins: totalAllottedSight,
    totalBufferAddedMins: totalAllottedSight - totalAvgSight,
    estimatedCheckInTime: formatClockMins(rawArrivalAtStay),
    estimatedCheckInMins: rawArrivalAtStay,
    fitsBeforeTargetCheckIn,
    estimatedReturnTime,
  };
}
