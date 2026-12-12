import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  Bus,
  Calculator,
  Check,
  Clock,
  Compass,
  FileDown,
  Flame,
  IndianRupee,
  MapPin,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppTheme, StudentResponse } from '../types/dashboard';
import {
  ARAKU_PLACES,
  buildChronologicalItinerary,
  COMBO_STRATEGIES,
  ComboPresetId,
  formatDurationLabel,
} from '../utils/arakuRoutePlanner';
import { exportExecutivePdf } from '../utils/pdfExport';
import { ChartDrilldownSelection } from './ChartStudentsModal';
import { ChartTooltip } from './ChartTooltip';
import {
  PlannerPdfBudgetRow,
  PlannerPdfRenderer,
  PlannerPdfScheduleRow,
  PlannerPdfTicketRow,
} from './PlannerPdfRenderer';

export { ARAKU_PLACES };
export type TransportModeKey = 'bus' | 'tempo' | 'train';
export type StayModeKey = 'tent' | 'room4' | 'room3';
export type Day2SpotKey = 'vanajangi' | 'lambasinghi' | 'balda';

export interface BudgetPricingConfig {
  nights: number; // Strictly 1 night for 2D/1N plan
  busPackageRate: number; // Per 40-seater AC bus (2D/1N round trip + night halt)
  busCapacity: number;
  tempoPackageRate: number; // Per 17-seater AC tempo (2D/1N round trip + night halt)
  tempoCapacity: number;
  trainPerStudent: number; // Train round-trip + local shared cabs in Araku
  tentPackageRate: number; // Per 3-sharing tent for 1 night
  room4PackageRate: number; // Per 4-member room for 1 night
  room3PackageRate: number; // Per 3-member room for 1 night
  foodDay1Breakfast: number;
  foodDay1Lunch: number;
  foodDay1Snacks: number;
  foodDay1Dinner: number;
  foodDay2Breakfast: number;
  foodDay2Lunch: number;
  campfirePackageRate: number;
  vanajangiFee: number;
  lambasinghiFee: number;
  baldaDay2Fee: number;
  placeFees: Record<string, number>;
}

const DEFAULT_PLACE_FEES: Record<string, number> = ARAKU_PLACES.reduce(
  (acc, place) => {
    acc[place.id] = place.defaultFee;
    return acc;
  },
  {} as Record<string, number>
);

export const DEFAULT_BUDGET_PRICING: BudgetPricingConfig = {
  nights: 1,
  busPackageRate: 28000,
  busCapacity: 40,
  tempoPackageRate: 17500,
  tempoCapacity: 17,
  trainPerStudent: 900,
  tentPackageRate: 1050,
  room4PackageRate: 2800,
  room3PackageRate: 2550,
  foodDay1Breakfast: 80,
  foodDay1Lunch: 180,
  foodDay1Snacks: 70,
  foodDay1Dinner: 180,
  foodDay2Breakfast: 90,
  foodDay2Lunch: 150,
  campfirePackageRate: 1200,
  vanajangiFee: 50,
  lambasinghiFee: 50,
  baldaDay2Fee: 20,
  placeFees: DEFAULT_PLACE_FEES,
};

export const PRICING_STORAGE_KEY = 'chalo_araku_pricing_v2';

export function loadSavedPricing(): BudgetPricingConfig {
  try {
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (!raw) return DEFAULT_BUDGET_PRICING;
    const parsed = JSON.parse(raw) as Partial<BudgetPricingConfig>;
    return {
      ...DEFAULT_BUDGET_PRICING,
      ...parsed,
      nights: 1,
      placeFees: {
        ...DEFAULT_PLACE_FEES,
        ...(parsed.placeFees ?? {}),
      },
    };
  } catch {
    return DEFAULT_BUDGET_PRICING;
  }
}

export function savePricingToStorage(pricing: BudgetPricingConfig): void {
  try {
    localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(pricing));
  } catch {
    // Ignore storage quota errors
  }
}

export function computePerStudentFoodTotal(p: BudgetPricingConfig): number {
  return (
    p.foodDay1Breakfast +
    p.foodDay1Lunch +
    p.foodDay1Snacks +
    p.foodDay1Dinner +
    p.foodDay2Breakfast +
    p.foodDay2Lunch
  );
}

export interface StudentCostEstimate {
  student: StudentResponse;
  minTotal: number;
  maxTotal: number;
  avgTotal: number;
  transportAvg: number;
  stayAvg: number;
  activitiesTotal: number;
  foodTotal: number;
}

export interface BudgetSummary {
  nights: number;
  studentCount: number;
  min: number;
  max: number;
  avg: number;
  avgTransport: number;
  avgStay: number;
  avgActivities: number;
  avgFood: number;
  estimates: StudentCostEstimate[];
}

export function computeStudentBudgetSummary(
  responses: StudentResponse[],
  pricing: BudgetPricingConfig = DEFAULT_BUDGET_PRICING
): BudgetSummary {
  if (responses.length === 0) {
    return {
      nights: 1,
      studentCount: 0,
      min: 0,
      max: 0,
      avg: 0,
      avgTransport: 0,
      avgStay: 0,
      avgActivities: 0,
      avgFood: 0,
      estimates: [],
    };
  }

  const headcount = Math.max(responses.length, 1);
  const busPerHead = Math.round(
    (Math.ceil(headcount / Math.max(pricing.busCapacity, 1)) * pricing.busPackageRate) /
      headcount
  );
  const tempoPerHead = Math.round(
    (Math.ceil(headcount / Math.max(pricing.tempoCapacity, 1)) * pricing.tempoPackageRate) /
      headcount
  );
  const trainPerHead = Math.round(pricing.trainPerStudent);

  const allTransport = [busPerHead, tempoPerHead, trainPerHead];
  const minAllTransport = Math.min(...allTransport);
  const maxAllTransport = Math.max(...allTransport);
  const avgAllTransport =
    allTransport.reduce((a, b) => a + b, 0) / allTransport.length;

  // Strictly 1 Night stay per student
  const tentPerHead = Math.round(pricing.tentPackageRate / 3);
  const room4PerHead = Math.round(pricing.room4PackageRate / 4);
  const room3PerHead = Math.round(pricing.room3PackageRate / 3);
  const stayRates = [tentPerHead, room4PerHead, room3PerHead];
  const avgAllStay = stayRates.reduce((a, b) => a + b, 0) / stayRates.length;

  const foodTotal = computePerStudentFoodTotal(pricing);

  const estimates: StudentCostEstimate[] = responses.map((student) => {
    let tMin = minAllTransport;
    let tMax = maxAllTransport;
    let tAvg = avgAllTransport;
    const tLower = student.transport.toLowerCase();
    if (!student.transportFlexible) {
      if (tLower.includes('bus')) {
        tMin = tMax = tAvg = busPerHead;
      } else if (tLower.includes('tempo')) {
        tMin = tMax = tAvg = tempoPerHead;
      } else if (tLower.includes('train')) {
        tMin = tMax = tAvg = trainPerHead;
      }
    }

    const pickedStayCosts: number[] = [];
    for (const acc of student.accommodation) {
      const aLower = acc.toLowerCase();
      if (aLower.includes('tent')) pickedStayCosts.push(tentPerHead);
      else if (aLower.includes('4')) pickedStayCosts.push(room4PerHead);
      else if (aLower.includes('3')) pickedStayCosts.push(room3PerHead);
    }

    const sMin =
      pickedStayCosts.length > 0 ? Math.min(...pickedStayCosts) : Math.min(...stayRates);
    const sMax =
      pickedStayCosts.length > 0 ? Math.max(...pickedStayCosts) : Math.max(...stayRates);
    const sAvg =
      pickedStayCosts.length > 0
        ? pickedStayCosts.reduce((a, b) => a + b, 0) / pickedStayCosts.length
        : avgAllStay;

    // Match selected destinations to actual ticket fees
    let destTickets = 0;
    for (const place of ARAKU_PLACES) {
      const matched = student.destinations.some((d) =>
        d.toLowerCase().includes(place.matchKeyword)
      );
      if (matched) {
        destTickets += pricing.placeFees[place.id] ?? place.defaultFee;
      }
    }
    if (destTickets === 0 && student.destinations.length > 0) {
      destTickets = student.destinations.length * 30;
    }

    let day2Cost = pricing.vanajangiFee;
    const d2 = student.day2.toLowerCase();
    if (d2.includes('lambasinghi')) day2Cost = pricing.lambasinghiFee;
    else if (d2.includes('balda')) day2Cost = pricing.baldaDay2Fee;
    else if (d2 === 'not specified') day2Cost = 0;

    const campfirePerHead = Math.round(pricing.campfirePackageRate / headcount);
    const activitiesTotal = destTickets + day2Cost + campfirePerHead;

    const minTotal = Math.round(tMin + sMin + activitiesTotal + foodTotal);
    const maxTotal = Math.round(tMax + sMax + activitiesTotal + foodTotal);
    const avgTotal = Math.round(tAvg + sAvg + activitiesTotal + foodTotal);

    return {
      student,
      minTotal,
      maxTotal,
      avgTotal,
      transportAvg: Math.round(tAvg),
      stayAvg: Math.round(sAvg),
      activitiesTotal: Math.round(activitiesTotal),
      foodTotal: Math.round(foodTotal),
    };
  });

  const min = Math.min(...estimates.map((e) => e.minTotal));
  const max = Math.max(...estimates.map((e) => e.maxTotal));
  const avg = Math.round(
    estimates.reduce((acc, e) => acc + e.avgTotal, 0) / estimates.length
  );

  const avgTransport = Math.round(
    estimates.reduce((acc, e) => acc + e.transportAvg, 0) / estimates.length
  );
  const avgStay = Math.round(
    estimates.reduce((acc, e) => acc + e.stayAvg, 0) / estimates.length
  );
  const avgActivities = Math.round(
    estimates.reduce((acc, e) => acc + e.activitiesTotal, 0) / estimates.length
  );

  return {
    nights: 1,
    studentCount: estimates.length,
    min,
    max,
    avg,
    avgTransport,
    avgStay,
    avgActivities,
    avgFood: Math.round(foodTotal),
    estimates,
  };
}

interface BudgetCalculatorProps {
  responses: StudentResponse[];
  pricing: BudgetPricingConfig;
  theme: AppTheme;
  onPricingChange: (next: BudgetPricingConfig) => void;
  onResetPricing: () => void;
  isFiltered: boolean;
  onInspectStudents: (sel: ChartDrilldownSelection) => void;
}

export const BudgetCalculator: React.FC<BudgetCalculatorProps> = ({
  responses,
  pricing,
  theme,
  onPricingChange,
  onResetPricing,
  isFiltered,
  onInspectStudents,
}) => {
  const isDark = theme === 'dark';
  const isBlue = theme === 'blue';
  const tickColor = isDark ? '#a7f3d0' : isBlue ? '#1e3a8a' : '#065f46';
  const gridStroke = isDark ? '#064e3b' : isBlue ? '#bfdbfe' : '#a7f3d0';
  const labelColor = isDark ? '#6ee7b7' : isBlue ? '#1d4ed8' : '#047857';

  const [showRates, setShowRates] = useState(false);
  const [groupSize, setGroupSize] = useState<number>(() =>
    Math.max(responses.length, 30)
  );
  const [selectedTransport, setSelectedTransport] =
    useState<TransportModeKey>('bus');
  const [selectedStay, setSelectedStay] = useState<StayModeKey>('room4');
  const [selectedDay2, setSelectedDay2] = useState<Day2SpotKey>('vanajangi');
  const [activeComboId, setActiveComboId] = useState<ComboPresetId>('balanced');
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>(
    () => COMBO_STRATEGIES[0].placeIds
  );
  const [isExportingPlannerPdf, setIsExportingPlannerPdf] = useState(false);
  const [plannerPdfError, setPlannerPdfError] = useState<string | null>(null);

  const plannerPdfRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (responses.length > 0) {
      setGroupSize(responses.length);
    }
  }, [responses.length]);

  const summary = useMemo(
    () => computeStudentBudgetSummary(responses, pricing),
    [responses, pricing]
  );

  const effectiveGroupSize = Math.max(groupSize, 1);

  const transportCalc = useMemo(() => {
    if (selectedTransport === 'bus') {
      const count = Math.ceil(
        effectiveGroupSize / Math.max(pricing.busCapacity, 1)
      );
      const groupCost = count * pricing.busPackageRate;
      return {
        label: `40-Seater AC Bus (${count} bus${count > 1 ? 'es' : ''})`,
        basis: `₹${pricing.busPackageRate.toLocaleString('en-IN')} × ${count} ÷ ${effectiveGroupSize} students`,
        groupCost,
        perStudent: Math.round(groupCost / effectiveGroupSize),
      };
    }
    if (selectedTransport === 'tempo') {
      const count = Math.ceil(
        effectiveGroupSize / Math.max(pricing.tempoCapacity, 1)
      );
      const groupCost = count * pricing.tempoPackageRate;
      return {
        label: `17-Seater AC Tempo (${count} tempo${count > 1 ? 's' : ''})`,
        basis: `₹${pricing.tempoPackageRate.toLocaleString('en-IN')} × ${count} ÷ ${effectiveGroupSize} students`,
        groupCost,
        perStudent: Math.round(groupCost / effectiveGroupSize),
      };
    }
    const groupCost = effectiveGroupSize * pricing.trainPerStudent;
    return {
      label: 'Train + Local Araku Cabs',
      basis: `₹${pricing.trainPerStudent.toLocaleString('en-IN')} round-trip train & shared jeep`,
      groupCost,
      perStudent: Math.round(pricing.trainPerStudent),
    };
  }, [selectedTransport, effectiveGroupSize, pricing]);

  const stayCalc = useMemo(() => {
    if (selectedStay === 'tent') {
      const units = Math.ceil(effectiveGroupSize / 3);
      const groupCost = units * pricing.tentPackageRate;
      return {
        label: `Camping Tents — 3-sharing (${units} tent${units > 1 ? 's' : ''}, 1 Night)`,
        basis: `₹${pricing.tentPackageRate.toLocaleString('en-IN')}/tent × ${units} ÷ ${effectiveGroupSize}`,
        groupCost,
        perStudent: Math.round(groupCost / effectiveGroupSize),
      };
    }
    if (selectedStay === 'room4') {
      const units = Math.ceil(effectiveGroupSize / 4);
      const groupCost = units * pricing.room4PackageRate;
      return {
        label: `4-Membered Room (${units} room${units > 1 ? 's' : ''}, 1 Night)`,
        basis: `₹${pricing.room4PackageRate.toLocaleString('en-IN')}/room × ${units} ÷ ${effectiveGroupSize}`,
        groupCost,
        perStudent: Math.round(groupCost / effectiveGroupSize),
      };
    }
    const units = Math.ceil(effectiveGroupSize / 3);
    const groupCost = units * pricing.room3PackageRate;
    return {
      label: `3-Membered Room (${units} room${units > 1 ? 's' : ''}, 1 Night)`,
      basis: `₹${pricing.room3PackageRate.toLocaleString('en-IN')}/room × ${units} ÷ ${effectiveGroupSize}`,
      groupCost,
      perStudent: Math.round(groupCost / effectiveGroupSize),
    };
  }, [selectedStay, effectiveGroupSize, pricing]);

  const selectedPlacesList = useMemo(
    () =>
      ARAKU_PLACES.filter((p) => selectedPlaceIds.includes(p.id)).sort(
        (a, b) => a.corridorOrder - b.corridorOrder
      ),
    [selectedPlaceIds]
  );

  const day2Meta = useMemo(() => {
    if (selectedDay2 === 'lambasinghi') {
      return {
        label: 'Lambasinghi Sunrise & Fog Valley',
        fee: pricing.lambasinghiFee,
      };
    }
    if (selectedDay2 === 'balda') {
      return {
        label: 'Balda Caves & Sunrise Ridge',
        fee: pricing.baldaDay2Fee,
      };
    }
    return {
      label: 'Vanjangi Hills (Cloud Bed Sunrise)',
      fee: pricing.vanajangiFee,
    };
  }, [selectedDay2, pricing]);

  const ticketsTotalPerStudent = useMemo(() => {
    const day1Tickets = selectedPlacesList.reduce(
      (sum, p) => sum + (pricing.placeFees[p.id] ?? p.defaultFee),
      0
    );
    return day1Tickets + day2Meta.fee;
  }, [selectedPlacesList, pricing, day2Meta]);

  const foodTotalPerStudent = useMemo(
    () => computePerStudentFoodTotal(pricing),
    [pricing]
  );

  const campfirePerStudent = useMemo(
    () => Math.round(pricing.campfirePackageRate / effectiveGroupSize),
    [pricing.campfirePackageRate, effectiveGroupSize]
  );

  const selectedTotalPerStudent =
    transportCalc.perStudent +
    stayCalc.perStudent +
    foodTotalPerStudent +
    ticketsTotalPerStudent +
    campfirePerStudent;

  const selectedGroupTotal =
    transportCalc.groupCost +
    stayCalc.groupCost +
    pricing.campfirePackageRate +
    (foodTotalPerStudent + ticketsTotalPerStudent) * effectiveGroupSize;

  // Compute live metrics for all 4 combinatorial route options for side-by-side comparison
  const comboEvaluations = useMemo(() => {
    return COMBO_STRATEGIES.map((combo) => {
      const places = ARAKU_PLACES.filter((p) => combo.placeIds.includes(p.id));
      const ticketsSum =
        places.reduce(
          (sum, p) => sum + (pricing.placeFees[p.id] ?? p.defaultFee),
          0
        ) + day2Meta.fee;
      const totalPerHead =
        transportCalc.perStudent +
        stayCalc.perStudent +
        foodTotalPerStudent +
        ticketsSum +
        campfirePerStudent;

      const plan = buildChronologicalItinerary({
        selectedPlaces: places,
        placeFees: pricing.placeFees,
        transportLabel: transportCalc.label,
        stayLabel: stayCalc.label,
        day2Label: day2Meta.label,
        day2Fee: day2Meta.fee,
        foodDay1Breakfast: pricing.foodDay1Breakfast,
        foodDay1Lunch: pricing.foodDay1Lunch,
        foodDay1Dinner: pricing.foodDay1Dinner,
        foodDay2Breakfast: pricing.foodDay2Breakfast,
        foodDay2Lunch: pricing.foodDay2Lunch,
        campfirePerStudent,
      });

      return {
        ...combo,
        spotCount: places.length,
        ticketsSum,
        totalPerHead,
        avgSightLabel: formatDurationLabel(plan.totalSightseeingAvgMins),
        allottedSightLabel: formatDurationLabel(plan.totalSightseeingAllottedMins),
        checkInTime: plan.estimatedCheckInTime,
      };
    });
  }, [
    pricing,
    day2Meta,
    transportCalc.perStudent,
    transportCalc.label,
    stayCalc.perStudent,
    stayCalc.label,
    foodTotalPerStudent,
    campfirePerStudent,
  ]);

  const activeComboName = useMemo(() => {
    const found = COMBO_STRATEGIES.find((c) => c.id === activeComboId);
    return found ? found.name : `Custom Selection (${selectedPlacesList.length} spots)`;
  }, [activeComboId, selectedPlacesList.length]);

  const chronologicalPlan = useMemo(
    () =>
      buildChronologicalItinerary({
        selectedPlaces: selectedPlacesList,
        placeFees: pricing.placeFees,
        transportLabel: transportCalc.label,
        stayLabel: stayCalc.label,
        day2Label: day2Meta.label,
        day2Fee: day2Meta.fee,
        foodDay1Breakfast: pricing.foodDay1Breakfast,
        foodDay1Lunch: pricing.foodDay1Lunch,
        foodDay1Dinner: pricing.foodDay1Dinner,
        foodDay2Breakfast: pricing.foodDay2Breakfast,
        foodDay2Lunch: pricing.foodDay2Lunch,
        campfirePerStudent,
      }),
    [selectedPlacesList, pricing, transportCalc.label, stayCalc.label, day2Meta, campfirePerStudent]
  );

  const budgetRows: PlannerPdfBudgetRow[] = useMemo(
    () => [
      {
        category: 'Transport (2D/1N)',
        item: transportCalc.label,
        basis: transportCalc.basis,
        perStudent: transportCalc.perStudent,
        groupTotal: transportCalc.groupCost,
      },
      {
        category: '1-Night Stay Only',
        item: stayCalc.label,
        basis: `${stayCalc.basis} · Day 1 8:00 PM check-in to Day 2 03:30 AM vacate`,
        perStudent: stayCalc.perStudent,
        groupTotal: stayCalc.groupCost,
      },
      {
        category: 'Campfire & Music',
        item: '1-Hr Acoustic Musical Night & Group Campfire',
        basis: `₹${pricing.campfirePackageRate.toLocaleString('en-IN')} group firewood/sound ÷ ${effectiveGroupSize} students (09:00 PM – 10:00 PM)`,
        perStudent: campfirePerStudent,
        groupTotal: pricing.campfirePackageRate,
      },
      {
        category: 'Food (Day 1)',
        item: '1h Breakfast, 2h Lunch, Snacks & Night Dinner',
        basis: `₹${pricing.foodDay1Breakfast} + ₹${pricing.foodDay1Lunch} + ₹${pricing.foodDay1Snacks} + ₹${pricing.foodDay1Dinner}`,
        perStudent:
          pricing.foodDay1Breakfast +
          pricing.foodDay1Lunch +
          pricing.foodDay1Snacks +
          pricing.foodDay1Dinner,
        groupTotal:
          (pricing.foodDay1Breakfast +
            pricing.foodDay1Lunch +
            pricing.foodDay1Snacks +
            pricing.foodDay1Dinner) *
          effectiveGroupSize,
      },
      {
        category: 'Food (Day 2)',
        item: '1h Post-Sunrise Breakfast & 2h Return Lunch',
        basis: `₹${pricing.foodDay2Breakfast} + ₹${pricing.foodDay2Lunch}`,
        perStudent: pricing.foodDay2Breakfast + pricing.foodDay2Lunch,
        groupTotal:
          (pricing.foodDay2Breakfast + pricing.foodDay2Lunch) *
          effectiveGroupSize,
      },
      {
        category: 'Entrance Tickets',
        item: `${selectedPlacesList.length} Day-1 spots + ${day2Meta.label}`,
        basis: 'Live sum of selected visit places & Day 2 sunrise spot',
        perStudent: ticketsTotalPerStudent,
        groupTotal: ticketsTotalPerStudent * effectiveGroupSize,
      },
    ],
    [
      transportCalc,
      stayCalc,
      pricing,
      effectiveGroupSize,
      selectedPlacesList.length,
      day2Meta.label,
      ticketsTotalPerStudent,
      campfirePerStudent,
    ]
  );

  const scheduleRowsForPdf: PlannerPdfScheduleRow[] = useMemo(
    () =>
      chronologicalPlan.rows.map((r) => ({
        day: r.day,
        time: r.time,
        activity: r.activity,
        routeBadge: r.routeBadge,
        locationNote: r.locationNote,
        avgTime: r.avgTime,
        allottedTime: r.allottedTime,
        ticketFee: r.ticketFee,
      })),
    [chronologicalPlan.rows]
  );

  const selectedTicketsForPdf: PlannerPdfTicketRow[] = useMemo(() => {
    const spotRows = chronologicalPlan.rows
      .filter((r) => r.rowType === 'spot')
      .map((r) => ({
        name: r.activity,
        timing: `${r.day} · ${r.time}`,
        avgTime: r.avgTime,
        allottedTime: r.allottedTime,
        fee: r.ticketFee,
      }));
    return spotRows;
  }, [chronologicalPlan.rows]);

  const breakdownChartData = useMemo(
    () => [
      {
        name: 'Transport',
        amount: transportCalc.perStudent,
        color: isBlue ? '#2563EB' : '#059669',
      },
      {
        name: '1-Night Stay',
        amount: stayCalc.perStudent,
        color: isBlue ? '#0EA5E9' : '#0D9488',
      },
      {
        name: 'Food (2D/1N)',
        amount: foodTotalPerStudent,
        color: isBlue ? '#EAB308' : '#D97706',
      },
      {
        name: 'Tickets',
        amount: ticketsTotalPerStudent,
        color: '#16A34A',
      },
      {
        name: 'Campfire Night',
        amount: campfirePerStudent,
        color: isBlue ? '#1D4ED8' : '#0284C7',
      },
    ],
    [
      transportCalc.perStudent,
      stayCalc.perStudent,
      foodTotalPerStudent,
      ticketsTotalPerStudent,
      campfirePerStudent,
      isBlue,
    ]
  );

  const togglePlace = (placeId: string) => {
    setActiveComboId('custom');
    setSelectedPlaceIds((prev) =>
      prev.includes(placeId)
        ? prev.filter((id) => id !== placeId)
        : [...prev, placeId]
    );
  };

  const applyComboStrategy = (comboId: Exclude<ComboPresetId, 'custom'>) => {
    const spec = COMBO_STRATEGIES.find((c) => c.id === comboId);
    if (!spec) return;
    setActiveComboId(comboId);
    setSelectedPlaceIds(spec.placeIds);
    if (comboId === 'saver') {
      setSelectedTransport('bus');
      setSelectedStay('room4');
    }
  };

  const selectAllPlaces = () => {
    setActiveComboId('custom');
    setSelectedPlaceIds(ARAKU_PLACES.map((p) => p.id));
  };

  const updateScalarRate = (
    key: Exclude<keyof BudgetPricingConfig, 'placeFees'>,
    value: number
  ) => {
    const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
    const next: BudgetPricingConfig = {
      ...pricing,
      [key]: key === 'nights' ? 1 : safeVal,
    };
    onPricingChange(next);
    savePricingToStorage(next);
  };

  const updatePlaceFee = (placeId: string, value: number) => {
    const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
    const next: BudgetPricingConfig = {
      ...pricing,
      placeFees: {
        ...pricing.placeFees,
        [placeId]: safeVal,
      },
    };
    onPricingChange(next);
    savePricingToStorage(next);
  };

  const handleExportPlannerPdf = async () => {
    if (!plannerPdfRef.current || isExportingPlannerPdf) return;
    setPlannerPdfError(null);
    setIsExportingPlannerPdf(true);
    try {
      await exportExecutivePdf(
        plannerPdfRef.current,
        'chalo-araku-2d1n-budget-itinerary'
      );
    } catch {
      setPlannerPdfError('Could not export the planner PDF right now. Please try again.');
    } finally {
      setIsExportingPlannerPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="araku-card-hover rounded-2xl border border-emerald-900/10 bg-white p-4 sm:p-5 shadow-xs blue:border-blue-200 dark:border-emerald-800/50 dark:bg-[#0e1e1a]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-900/10 pb-4 blue:border-blue-100 dark:border-emerald-800/45">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm blue:from-blue-600 blue:to-sky-500">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                2-Day / 1-Night Araku Budget &amp; Combinatorial Route Planner
              </h2>
              <p className="mt-0.5 text-xs text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                Day 1 05:00 AM start · 1h Breakfast · 2h Lunch · 1-Hr Campfire Musical Night · Day 2 trekked by 06:00 AM
                {isFiltered ? ' · Filtered student group' : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRates((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-emerald-50/70 px-3 text-xs font-semibold text-emerald-900 transition-all hover:border-emerald-400 hover:bg-emerald-100 blue:border-blue-200 blue:bg-blue-50 blue:text-blue-900 blue:hover:border-blue-400 blue:hover:bg-blue-100 dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-200 dark:hover:bg-emerald-900/50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{showRates ? 'Hide Price Editor' : 'Edit & Save Prices'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportPlannerPdf()}
              disabled={isExportingPlannerPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md disabled:opacity-60 blue:bg-blue-600 blue:hover:bg-blue-700"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>
                {isExportingPlannerPdf ? 'Exporting PDF...' : 'Export Planner PDF'}
              </span>
            </button>
          </div>
        </div>

        {plannerPdfError && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 blue:border-yellow-300 blue:bg-yellow-50 blue:text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
            {plannerPdfError}
          </div>
        )}

        {/* NON-CLICKABLE Budget Summary KPI Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="araku-card-hover rounded-xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-4 blue:border-blue-200 blue:from-blue-50 blue:to-sky-50 dark:border-emerald-700/60 dark:from-emerald-950/50 dark:to-teal-950/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-900 blue:text-blue-950 dark:text-emerald-200">
                Selected Plan / Student
              </span>
              <Sparkles className="h-4 w-4 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
            </div>
            <div className="mt-2 select-text araku-num text-2xl sm:text-[26px] font-extrabold text-emerald-800 blue:text-blue-700 dark:text-emerald-200">
              ₹{selectedTotalPerStudent.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-emerald-800/80 blue:text-slate-600 dark:text-emerald-300/80">
              Group ({effectiveGroupSize} students):{' '}
              <span className="araku-num font-bold">
                ₹{selectedGroupTotal.toLocaleString('en-IN')}
              </span>
            </p>
          </div>

          <div className="araku-card-hover rounded-xl border border-emerald-900/10 bg-[#f6fbf8] p-4 blue:border-emerald-200 blue:bg-emerald-50/75 dark:border-emerald-800/50 dark:bg-[#071310]/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-800 blue:text-emerald-950 dark:text-emerald-300">
                Minimum Estimated Cost
              </span>
              <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-2 select-text araku-num text-2xl sm:text-[26px] font-extrabold text-emerald-700 dark:text-emerald-300">
              ₹{summary.min.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-emerald-800/70 blue:text-emerald-800 dark:text-emerald-300/70">
              1-Night minimum path + campfire night
            </p>
          </div>

          <div className="araku-card-hover rounded-xl border border-teal-200/80 bg-teal-50/60 p-4 blue:border-blue-100 blue:bg-white dark:border-teal-800/50 dark:bg-teal-950/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-900 blue:text-blue-900 dark:text-teal-200">
                Average Student Estimate
              </span>
              <IndianRupee className="h-4 w-4 text-teal-600 blue:text-blue-600 dark:text-teal-400" />
            </div>
            <div className="mt-2 select-text araku-num text-2xl sm:text-[26px] font-extrabold text-teal-800 blue:text-blue-800 dark:text-teal-200">
              ₹{summary.avg.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-teal-800/75 blue:text-slate-600 dark:text-teal-300/75">
              Mean across <span className="araku-num font-bold">{summary.studentCount}</span> survey picks
            </p>
          </div>

          <div className="araku-card-hover rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 blue:border-yellow-200 blue:bg-yellow-50/85 dark:border-amber-800/50 dark:bg-amber-950/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                Maximum Estimated Cost
              </span>
              <TrendingUp className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="mt-2 select-text araku-num text-2xl sm:text-[26px] font-extrabold text-amber-800 dark:text-amber-200">
              ₹{summary.max.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-amber-800/75 dark:text-amber-300/75">
              Upper bound (Tempo / 3-bed / Balloon)
            </p>
          </div>
        </div>

        {/* Scenario Configuration Bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-emerald-900/10 bg-[#f6fbf8] p-4 sm:grid-cols-2 lg:grid-cols-4 blue:border-blue-100 blue:bg-blue-50/45 dark:border-emerald-800/50 dark:bg-[#071310]">
          <div>
            <label className="block text-[11px] font-semibold text-emerald-900 blue:text-blue-950 dark:text-emerald-200">
              Group Size (Students)
            </label>
            <input
              type="number"
              min={5}
              max={200}
              value={groupSize}
              onChange={(e) => setGroupSize(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 araku-num text-xs font-bold text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-blue-950 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#0e1e1a] dark:text-emerald-50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-900 blue:text-blue-950 dark:text-emerald-200">
              Transport Package (2D / 1N)
            </label>
            <select
              value={selectedTransport}
              onChange={(e) =>
                setSelectedTransport(e.target.value as TransportModeKey)
              }
              className="mt-1 h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-800 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#0e1e1a] dark:text-emerald-50"
            >
              <option value="bus">
                40-Seater AC Bus (₹{pricing.busPackageRate.toLocaleString('en-IN')}/bus)
              </option>
              <option value="tempo">
                17-Seater Tempo (₹{pricing.tempoPackageRate.toLocaleString('en-IN')}/tempo)
              </option>
              <option value="train">
                Train + Local Araku Cabs (₹{pricing.trainPerStudent}/head)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-900 blue:text-blue-950 dark:text-emerald-200">
              1-Night Room / Tent Stay Only
            </label>
            <select
              value={selectedStay}
              onChange={(e) => setSelectedStay(e.target.value as StayModeKey)}
              className="mt-1 h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-800 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#0e1e1a] dark:text-emerald-50"
            >
              <option value="tent">
                Camping Tents 3-sharing (₹{pricing.tentPackageRate}/tent)
              </option>
              <option value="room4">
                4-Member Room (₹{pricing.room4PackageRate}/room)
              </option>
              <option value="room3">
                3-Member Room (₹{pricing.room3PackageRate}/room)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-900 blue:text-blue-950 dark:text-emerald-200">
              Day 2 Spot (Trekked by 06:00 AM)
            </label>
            <select
              value={selectedDay2}
              onChange={(e) => setSelectedDay2(e.target.value as Day2SpotKey)}
              className="mt-1 h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-800 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#0e1e1a] dark:text-emerald-50"
            >
              <option value="vanajangi">
                Vanjangi Hills (+₹{pricing.vanajangiFee} hill/jeep)
              </option>
              <option value="lambasinghi">
                Lambasinghi (+₹{pricing.lambasinghiFee} transfer)
              </option>
              <option value="balda">
                Balda Caves (+₹{pricing.baldaDay2Fee} entry)
              </option>
            </select>
          </div>
        </div>

        {/* Persistent Editable Pricing Panel */}
        {showRates && (
          <div className="mt-4 rounded-xl border border-emerald-300/70 bg-emerald-50/60 p-4 blue:border-blue-200 blue:bg-blue-50/60 dark:border-emerald-800/70 dark:bg-[#071310]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                  Edit &amp; Sustain Custom Rates (Auto-saved in browser)
                </h3>
                <p className="text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                  Any change to bus/tempo rent, 1-night room tariff, campfire setup, meal budgets, or place tickets is preserved automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetPricing}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-2.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 blue:border-blue-200 blue:text-blue-800 blue:hover:bg-blue-50 dark:border-emerald-700 dark:bg-[#0e1e1a] dark:text-emerald-200"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Default Araku Rates</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: '40-Seat Bus (₹/pkg)', key: 'busPackageRate' as const },
                { label: '17-Seat Tempo (₹/pkg)', key: 'tempoPackageRate' as const },
                { label: 'Train + Cabs (₹/head)', key: 'trainPerStudent' as const },
                { label: 'Tent 3-Share (₹/night)', key: 'tentPackageRate' as const },
                { label: '4-Bed Room (₹/night)', key: 'room4PackageRate' as const },
                { label: '3-Bed Room (₹/night)', key: 'room3PackageRate' as const },
                { label: 'Campfire Music (₹/grp)', key: 'campfirePackageRate' as const },
                { label: 'Day 1 Breakfast (₹)', key: 'foodDay1Breakfast' as const },
                { label: 'Day 1 Lunch (₹)', key: 'foodDay1Lunch' as const },
                { label: 'Day 1 Snacks (₹)', key: 'foodDay1Snacks' as const },
                { label: 'Day 1 Dinner (₹)', key: 'foodDay1Dinner' as const },
                { label: 'Day 2 Breakfast (₹)', key: 'foodDay2Breakfast' as const },
                { label: 'Day 2 Lunch (₹)', key: 'foodDay2Lunch' as const },
                { label: 'Vanjangi Entry (₹)', key: 'vanajangiFee' as const },
                { label: 'Lambasinghi Entry (₹)', key: 'lambasinghiFee' as const },
                { label: 'Balda Day 2 (₹)', key: 'baldaDay2Fee' as const },
              ].map((field) => (
                <label
                  key={field.key}
                  className="block text-[11px] font-medium text-emerald-900 blue:text-blue-950 dark:text-emerald-300"
                >
                  <span>{field.label}</span>
                  <input
                    type="number"
                    min={0}
                    max={250000}
                    value={pricing[field.key]}
                    onChange={(e) =>
                      updateScalarRate(field.key, Number(e.target.value))
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-emerald-200 bg-white px-2 araku-num text-xs font-semibold text-emerald-950 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-blue-950 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#0e1e1a] dark:text-emerald-100"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Combinatorial Route Comparison Grid */}
        <div className="mt-5 rounded-xl border border-emerald-900/12 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 p-4 blue:border-blue-200 blue:from-blue-50/75 blue:to-yellow-50/40 dark:border-emerald-800/50 dark:from-[#071310] dark:to-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
              <div>
                <h3 className="text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                  Combinatorial Route Possibilities (Distance, Time-of-Day &amp; Budget Optimized)
                </h3>
                <p className="text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                  Compare 4 pre-computed route combinations sorted chronologically along Vizag → Ananthagiri → Borra → Araku corridor
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={selectAllPlaces}
              className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white blue:border-blue-300 blue:text-blue-800 blue:hover:bg-blue-600 blue:hover:text-white dark:border-emerald-700 dark:bg-[#0e1e1a] dark:text-emerald-200"
            >
              All 13 Spots (Custom)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {comboEvaluations.map((combo) => {
              const isSelected = activeComboId === combo.id;
              return (
                <button
                  key={combo.id}
                  type="button"
                  onClick={() => applyComboStrategy(combo.id)}
                  className={`araku-card-hover flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-white ring-2 ring-emerald-500/20 blue:border-blue-600 blue:ring-blue-500/20 dark:border-emerald-400 dark:bg-[#0e1e1a]'
                      : 'border-emerald-900/12 bg-white/80 hover:border-emerald-400 blue:border-blue-100 blue:bg-white blue:hover:border-blue-400 dark:border-emerald-800/50 dark:bg-[#0e1e1a]/75 dark:hover:border-emerald-600'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                        {combo.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? 'bg-emerald-600 text-white blue:bg-blue-600'
                            : 'bg-emerald-100 text-emerald-800 blue:bg-blue-50 blue:text-blue-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                        }`}
                      >
                        {combo.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                      {combo.tagline}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-emerald-900/10 pt-2.5 text-[11px] blue:border-blue-100 dark:border-emerald-800/45">
                    <div>
                      <span className="block text-[10px] text-emerald-700/70 blue:text-slate-500 dark:text-emerald-300/70">
                        Total / Student
                      </span>
                      <span className="araku-num font-extrabold text-emerald-800 blue:text-blue-700 dark:text-emerald-300">
                        ₹{combo.totalPerHead.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-emerald-700/70 blue:text-slate-500 dark:text-emerald-300/70">
                        Check-in Est.
                      </span>
                      <span className="araku-num font-bold text-teal-700 blue:text-emerald-700 dark:text-teal-300">
                        {combo.checkInTime}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-emerald-700/70 blue:text-slate-500 dark:text-emerald-300/70">
                        Spots &amp; Tickets
                      </span>
                      <span className="araku-num font-semibold text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                        {combo.spotCount} · ₹{combo.ticketsSum}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-emerald-700/70 blue:text-slate-500 dark:text-emerald-300/70">
                        Avg / Allotted
                      </span>
                      <span className="araku-num font-semibold text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                        {combo.avgSightLabel} / {combo.allottedSightLabel}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visit Places Selector (Dynamically updates Entrance Tickets + Schedule) */}
        <div className="mt-5 rounded-xl border border-emerald-900/10 bg-[#f6fbf8] p-4 blue:border-blue-100 blue:bg-blue-50/45 dark:border-emerald-800/50 dark:bg-[#071310]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/10 pb-3 blue:border-blue-100 dark:border-emerald-800/45">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
              <div>
                <h3 className="text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                  Customize Visit Places (
                  <span className="araku-num-chip text-[11px]">{selectedPlacesList.length}</span>{' '}
                  Day-1 spots · Tickets{' '}
                  <span className="araku-num font-bold text-emerald-700 blue:text-blue-700 dark:text-emerald-300">
                    ₹{ticketsTotalPerStudent}
                  </span>
                  /student)
                </h3>
                <p className="text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                  Places automatically sequence by Araku highway distance (km) &amp; best time of day, with group coordination buffers
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ARAKU_PLACES.map((place) => {
              const checked = selectedPlaceIds.includes(place.id);
              const fee = pricing.placeFees[place.id] ?? place.defaultFee;
              return (
                <div
                  key={place.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                    checked
                      ? 'border-emerald-400 bg-white shadow-xs blue:border-blue-400 dark:border-emerald-600 dark:bg-[#0e1e1a]'
                      : 'border-emerald-900/10 bg-white/50 opacity-75 blue:border-blue-100 blue:bg-white/75 dark:border-emerald-800/40 dark:bg-[#0e1e1a]/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePlace(place.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white blue:border-blue-600 blue:bg-blue-600'
                          : 'border-emerald-400/60 bg-white blue:border-blue-300 dark:bg-[#071310]'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                        {place.name}
                      </span>
                      <span className="block truncate text-[10px] text-emerald-700/75 blue:text-slate-500 dark:text-emerald-300/70">
                        {place.distanceKm} km · {place.bestTimeLabel} · Avg {place.avgMins}m → Allotted {place.allottedMins}m
                      </span>
                    </div>
                  </button>

                  {showRates ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] text-emerald-700 blue:text-blue-700 dark:text-emerald-300">₹</span>
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        aria-label={`${place.name} ticket price`}
                        value={fee}
                        onChange={(e) =>
                          updatePlaceFee(place.id, Number(e.target.value))
                        }
                        className="h-6 w-14 rounded border border-emerald-300 bg-emerald-50/50 px-1.5 text-right araku-num text-[11px] font-bold text-emerald-950 blue:border-blue-200 blue:bg-blue-50 blue:text-blue-950 dark:border-emerald-700 dark:bg-[#071310] dark:text-emerald-100"
                      />
                    </div>
                  ) : (
                    <span className="shrink-0 araku-num-chip text-[11px]">
                      ₹{fee}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Itemized Tabular Budget Breakdown + Chart */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 overflow-hidden rounded-xl border border-emerald-900/15 blue:border-blue-200 dark:border-emerald-800/50">
            <div className="flex items-center justify-between border-b border-emerald-900/10 bg-emerald-50/80 px-4 py-2.5 blue:border-blue-100 blue:bg-blue-50 dark:border-emerald-800/50 dark:bg-emerald-950/50">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                <Utensils className="h-3.5 w-3.5 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
                <span>Itemized 2D / 1N Budget Breakdown Table</span>
              </div>
              <span className="araku-num-chip text-[11px]">
                {effectiveGroupSize} Students
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-900/10 bg-emerald-50/40 text-[11px] uppercase tracking-wide text-emerald-800 blue:border-blue-100 blue:bg-blue-50/55 blue:text-blue-900 dark:border-emerald-800/50 dark:bg-[#071310] dark:text-emerald-300">
                    <th className="px-3.5 py-2.5 font-semibold">Category</th>
                    <th className="px-3.5 py-2.5 font-semibold">Details &amp; Rate Basis</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">Per Student</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">Group Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/10 blue:divide-blue-100 dark:divide-emerald-800/40">
                  {budgetRows.map((row) => (
                    <tr
                      key={row.category}
                      className="transition-colors hover:bg-emerald-50/60 blue:hover:bg-blue-50/60 dark:hover:bg-emerald-900/25"
                    >
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-900 whitespace-nowrap blue:text-blue-900 dark:text-emerald-200">
                        {row.category}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium text-emerald-950 blue:text-slate-900 dark:text-emerald-100">
                          {row.item}
                        </div>
                        <div className="text-[11px] text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                          {row.basis}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-right araku-num font-bold text-emerald-950 whitespace-nowrap blue:text-blue-950 dark:text-emerald-100">
                        ₹{row.perStudent.toLocaleString('en-IN')}
                      </td>
                      <td className="px-3.5 py-2.5 text-right araku-num text-emerald-800 whitespace-nowrap blue:text-slate-700 dark:text-emerald-300">
                        ₹{row.groupTotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-100/70 font-bold blue:bg-blue-50 dark:bg-emerald-950/60">
                    <td
                      colSpan={2}
                      className="px-3.5 py-3 text-emerald-950 blue:text-blue-950 dark:text-emerald-50"
                    >
                      TOTAL TRIP ESTIMATE (2 Days / 1 Night + Campfire)
                    </td>
                    <td className="px-3.5 py-3 text-right araku-num text-sm font-extrabold text-emerald-800 whitespace-nowrap blue:text-blue-700 dark:text-emerald-300">
                      ₹{selectedTotalPerStudent.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3.5 py-3 text-right araku-num text-sm font-extrabold text-emerald-800 whitespace-nowrap blue:text-blue-700 dark:text-emerald-300">
                      ₹{selectedGroupTotal.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Non-clickable Category Share Chart */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-emerald-900/15 bg-[#f6fbf8] p-4 blue:border-blue-200 blue:bg-white dark:border-emerald-800/50 dark:bg-[#071310]">
            <div>
              <h3 className="text-xs font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-100">
                Per-Student Cost Share ({effectiveGroupSize} Students)
              </h3>
              <p className="mt-0.5 text-[11px] text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                Category-wise distribution for selected 2D/1N plan
              </p>
            </div>

            <div className="my-3 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdownChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 64, left: 6, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke={gridStroke}
                    className="dark:opacity-20"
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: tickColor }}
                    tickFormatter={(v) => `₹${v}`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={false}
                    content={
                      <ChartTooltip
                        theme={theme}
                        formatValue={(val) =>
                          `₹${Number(val ?? 0).toLocaleString('en-IN')} / student`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="amount"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={24}
                  >
                    {breakdownChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                    <LabelList
                      dataKey="amount"
                      position="right"
                      formatter={(val: unknown) => `₹${Number(val ?? 0).toLocaleString('en-IN')}`}
                      style={{ fontSize: 11, fontWeight: 700, fill: labelColor }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/10 pt-3 text-[11px] text-emerald-800/80 blue:border-blue-100 blue:text-slate-600 dark:border-emerald-800/45 dark:text-emerald-300/80">
              <span className="inline-flex items-center gap-1.5">
                <Bus className="h-3.5 w-3.5 text-emerald-600 blue:text-blue-600" />
                <span>{transportCalc.label}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-3.5 w-3.5 text-teal-600 blue:text-sky-600" />
                <span>1 Night · 1h Campfire</span>
              </span>
              {responses.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onInspectStudents({
                      title: 'Students in Active Survey Scope',
                      subtitle: `${responses.length} student preferences factored into Min / Avg / Max benchmarks`,
                      students: responses,
                    })
                  }
                  className="font-semibold text-emerald-700 underline-offset-2 hover:underline blue:text-blue-700 dark:text-emerald-300"
                >
                  Inspect {responses.length} students
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chronological Timewise Itinerary Table with Avg Time vs Allotted Time & Buffers */}
        <div className="mt-6 overflow-hidden rounded-xl border border-emerald-900/15 blue:border-blue-200 dark:border-emerald-800/50">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/10 bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-white blue:from-blue-600 blue:to-sky-500">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4.5 w-4.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold">
                  Chronological 2D / 1N Route &amp; Group Coordination Schedule ({activeComboName})
                </h3>
                <p className="text-[11px] text-emerald-50/90 blue:text-blue-50/95">
                  Includes 1h Breakfast, 2h Lunch, 1-Hr Campfire Musical Night &amp; 06:00 AM Day-2 trekked summit
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 font-semibold araku-num">
                <Flame className="h-3.5 w-3.5 text-amber-200" />
                <span>Campfire 9–10 PM · Summit by 06:00 AM</span>
              </span>
              <span className="rounded-md bg-white/15 px-2.5 py-1 font-semibold araku-num">
                Sightseeing Avg {formatDurationLabel(chronologicalPlan.totalSightseeingAvgMins)} → Allotted{' '}
                {formatDurationLabel(chronologicalPlan.totalSightseeingAllottedMins)}
              </span>
              <span className="rounded-md bg-white/20 px-2.5 py-1 font-bold araku-num">
                Stay Check-in: {chronologicalPlan.estimatedCheckInTime}
              </span>
            </div>
          </div>

          {!chronologicalPlan.fitsBeforeTargetCheckIn && (
            <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 blue:border-yellow-200 blue:bg-yellow-50 dark:border-amber-800/60 dark:bg-amber-950/45 dark:text-amber-200">
              <Compass className="h-4 w-4 shrink-0" />
              <span>
                Pacing note: Selecting {selectedPlacesList.length} places pushes Day 1 stay check-in to{' '}
                <strong className="araku-num">{chronologicalPlan.estimatedCheckInTime}</strong>. Pick one of the 4 combos above (like Balanced Favorites or Budget Saver) to check in cleanly by 08:00 PM for dinner &amp; the 1-hr musical campfire.
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-900/10 bg-emerald-50/70 text-[11px] uppercase tracking-wide text-emerald-900 blue:border-blue-100 blue:bg-blue-50 blue:text-blue-900 dark:border-emerald-800/50 dark:bg-[#071310] dark:text-emerald-300">
                  <th className="px-3.5 py-2.5 font-semibold">Day</th>
                  <th className="px-3.5 py-2.5 font-semibold">Clock Slot</th>
                  <th className="px-3.5 py-2.5 font-semibold">Activity / Visit Spot</th>
                  <th className="px-3.5 py-2.5 font-semibold">Route &amp; Coordination Note</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap">Avg Time</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap">Allotted Time</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap">Ticket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/10 blue:divide-blue-100 dark:divide-emerald-800/40">
                {chronologicalPlan.rows.map((row, idx) => (
                  <tr
                    key={`${row.day}-${row.time}-${idx}`}
                    className={`transition-colors hover:bg-emerald-50/70 blue:hover:bg-blue-50/70 dark:hover:bg-emerald-900/25 ${
                      row.rowType === 'meal'
                        ? 'bg-amber-50/40 blue:bg-yellow-50/70 dark:bg-amber-950/20'
                        : row.day === 'Day 2'
                        ? 'bg-teal-50/35 blue:bg-sky-50/45 dark:bg-teal-950/20'
                        : ''
                    }`}
                  >
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                          row.day === 'Day 1'
                            ? 'bg-emerald-100 text-emerald-800 blue:bg-blue-100 blue:text-blue-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                            : 'bg-teal-100 text-teal-800 blue:bg-emerald-100 blue:text-emerald-800 dark:bg-teal-900/60 dark:text-teal-200'
                        }`}
                      >
                        {row.day}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 araku-num font-bold text-emerald-900 whitespace-nowrap blue:text-blue-900 dark:text-emerald-200">
                      {row.time}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-emerald-950 blue:text-slate-900 dark:text-emerald-50">
                        {row.activity}
                      </div>
                      <div className="text-[10px] font-medium text-teal-700 blue:text-blue-700 dark:text-teal-400">
                        {row.routeBadge}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-emerald-800/80 blue:text-slate-600 dark:text-emerald-300/80">
                      {row.locationNote}
                    </td>
                    <td className="px-3.5 py-2.5 text-right araku-num text-emerald-800/80 whitespace-nowrap blue:text-slate-600 dark:text-emerald-300/80">
                      {row.avgTime}
                    </td>
                    <td className="px-3.5 py-2.5 text-right araku-num whitespace-nowrap">
                      <span className="araku-num-chip text-[11px]">
                        {row.allottedTime}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right araku-num font-bold text-emerald-800 whitespace-nowrap blue:text-blue-700 dark:text-emerald-300">
                      {row.ticketFee > 0 ? `₹${row.ticketFee}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <PlannerPdfRenderer
        reportRef={plannerPdfRef}
        groupSize={effectiveGroupSize}
        comboLabel={activeComboName}
        transportLabel={transportCalc.label}
        stayLabel={stayCalc.label}
        day2Label={day2Meta.label}
        minPerStudent={summary.min}
        avgPerStudent={summary.avg}
        maxPerStudent={summary.max}
        selectedPerStudent={selectedTotalPerStudent}
        selectedGroupTotal={selectedGroupTotal}
        budgetRows={budgetRows}
        selectedTickets={selectedTicketsForPdf}
        scheduleRows={scheduleRowsForPdf}
      />
    </div>
  );
};
