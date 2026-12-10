import { MUSCLE_GROUPS } from '../data/muscleGroups';
import type {
  BackupPayload,
  ChartPoint,
  ChartScope,
  Exercise,
  MuscleGroupId,
  ProgressSummary,
  TimeframeKey,
  WorkoutLog,
} from '../types/workout';

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function toISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateStr: string, days: number): string {
  const d = parseISODate(dateStr);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function formatThaiDate(dateStr: string): string {
  const d = parseISODate(dateStr);
  const day = d.getDate();
  const month = THAI_MONTHS_SHORT[d.getMonth()] ?? '';
  const buddhistYear = d.getFullYear() + 543;
  return `${day} ${month} ${String(buddhistYear).slice(-2)}`;
}

export function formatThaiShortDate(dateStr: string): string {
  const d = parseISODate(dateStr);
  return `${d.getDate()} ${THAI_MONTHS_SHORT[d.getMonth()] ?? ''}`;
}

export function formatThaiMonth(yearMonth: string): string {
  const [yearStr, monthStr] = yearMonth.split('-');
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const buddhistYear = Number(yearStr) + 543;
  return `${THAI_MONTHS_SHORT[monthIdx]} ${String(buddhistYear).slice(-2)}`;
}

export function formatNumber(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
}

export function getTimeframeRange(
  timeframe: TimeframeKey,
  referenceDate: string
): { startDate: string; endDate: string; prevStartDate: string; prevEndDate: string; comparisonLabel: string } {
  switch (timeframe) {
    case 'daily':
      return {
        startDate: referenceDate,
        endDate: referenceDate,
        prevStartDate: addDays(referenceDate, -30),
        prevEndDate: addDays(referenceDate, -1),
        comparisonLabel: 'เทียบกับครั้งก่อนหน้า',
      };
    case '7d':
      return {
        startDate: addDays(referenceDate, -6),
        endDate: referenceDate,
        prevStartDate: addDays(referenceDate, -13),
        prevEndDate: addDays(referenceDate, -7),
        comparisonLabel: '7 วันนี้ เทียบ 7 วันก่อน',
      };
    case '1m':
      return {
        startDate: addDays(referenceDate, -29),
        endDate: referenceDate,
        prevStartDate: addDays(referenceDate, -59),
        prevEndDate: addDays(referenceDate, -30),
        comparisonLabel: 'เดือนนี้ เทียบ เดือนก่อน',
      };
    case '12m':
      return {
        startDate: addDays(referenceDate, -364),
        endDate: referenceDate,
        prevStartDate: addDays(referenceDate, -729),
        prevEndDate: addDays(referenceDate, -365),
        comparisonLabel: 'ช่วงล่าสุด เทียบ ต้นรอบ 12 เดือน',
      };
  }
}

export function filterLogsByDateRange(
  logs: WorkoutLog[],
  startDate: string,
  endDate: string
): WorkoutLog[] {
  return logs.filter((log) => log.date >= startDate && log.date <= endDate);
}

export function filterLogsByTimeframe(
  logs: WorkoutLog[],
  timeframe: TimeframeKey,
  referenceDate: string
): WorkoutLog[] {
  const { startDate, endDate } = getTimeframeRange(timeframe, referenceDate);
  return filterLogsByDateRange(logs, startDate, endDate);
}

export function sortLogsDesc(logs: WorkoutLog[]): WorkoutLog[] {
  return [...logs].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });
}

export function sortLogsAsc(logs: WorkoutLog[]): WorkoutLog[] {
  return [...logs].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.createdAt - b.createdAt;
  });
}

export function calculateProgressSummary(params: {
  allLogs: WorkoutLog[];
  scope: ChartScope;
  exerciseId: string;
  muscleGroupId: MuscleGroupId;
  timeframe: TimeframeKey;
  referenceDate: string;
}): ProgressSummary {
  const { allLogs, scope, exerciseId, muscleGroupId, timeframe, referenceDate } = params;

  const scopedLogs = sortLogsAsc(
    allLogs.filter((log) =>
      scope === 'exercise' ? log.exerciseId === exerciseId : log.muscleGroupId === muscleGroupId
    )
  );

  const { startDate, endDate, prevStartDate, prevEndDate, comparisonLabel } = getTimeframeRange(
    timeframe,
    referenceDate
  );

  if (scopedLogs.length === 0) {
    return {
      latestWeightKg: null,
      latestDate: null,
      latestReps: null,
      latestSets: null,
      prWeightKg: null,
      prDate: null,
      currentPeriodValue: null,
      previousPeriodValue: null,
      deltaKg: null,
      deltaPercent: null,
      trend: 'none',
      comparisonLabel,
      sessionCountInPeriod: 0,
      totalVolumeInPeriod: 0,
    };
  }

  let latest = scopedLogs[scopedLogs.length - 1];
  if (scope === 'muscle') {
    const latestDayLogs = scopedLogs.filter((l) => l.date === latest.date);
    for (const l of latestDayLogs) {
      if (l.maxWeightKg > latest.maxWeightKg) {
        latest = l;
      }
    }
  }
  let prLog = scopedLogs[0];
  for (const log of scopedLogs) {
    if (log.maxWeightKg > prLog.maxWeightKg || (log.maxWeightKg === prLog.maxWeightKg && log.date >= prLog.date)) {
      prLog = log;
    }
  }

  const currentPeriodLogs = filterLogsByDateRange(scopedLogs, startDate, endDate);
  const previousPeriodLogs = filterLogsByDateRange(scopedLogs, prevStartDate, prevEndDate);

  const sessionCountInPeriod = currentPeriodLogs.length;
  const totalVolumeInPeriod = currentPeriodLogs.reduce(
    (sum, item) => sum + Math.max(0, item.maxWeightKg) * Math.max(1, item.reps) * Math.max(1, item.sets),
    0
  );

  let currentValue: number | null = null;
  let previousValue: number | null = null;
  let resolvedComparisonLabel = comparisonLabel;

  if (timeframe === 'daily') {
    if (currentPeriodLogs.length > 0) {
      currentValue = Math.max(...currentPeriodLogs.map((l) => l.maxWeightKg));
      const priorLogs = scopedLogs.filter((l) => l.date < referenceDate);
      if (priorLogs.length > 0) {
        previousValue = priorLogs[priorLogs.length - 1].maxWeightKg;
      }
    }
  } else if (timeframe === '12m') {
    if (currentPeriodLogs.length >= 2) {
      // Compare recent 30 days (or latest record) vs earliest record inside the 12-month window
      // unless there is actual prior-year data
      if (previousPeriodLogs.length > 0) {
        currentValue = Math.max(...currentPeriodLogs.map((l) => l.maxWeightKg));
        previousValue = Math.max(...previousPeriodLogs.map((l) => l.maxWeightKg));
        resolvedComparisonLabel = '12 เดือนนี้ เทียบ 12 เดือนก่อน';
      } else {
        currentValue = currentPeriodLogs[currentPeriodLogs.length - 1].maxWeightKg;
        previousValue = currentPeriodLogs[0].maxWeightKg;
        resolvedComparisonLabel = 'ล่าสุด เทียบ ต้นรอบ 12 เดือน';
      }
    } else if (currentPeriodLogs.length === 1) {
      currentValue = currentPeriodLogs[0].maxWeightKg;
    }
  } else {
    if (currentPeriodLogs.length > 0) {
      currentValue = Math.max(...currentPeriodLogs.map((l) => l.maxWeightKg));
    }
    if (previousPeriodLogs.length > 0) {
      previousValue = Math.max(...previousPeriodLogs.map((l) => l.maxWeightKg));
    } else if (currentPeriodLogs.length >= 2) {
      // Fallback within period: compare latest vs earliest in the same window if no prior period exists
      currentValue = currentPeriodLogs[currentPeriodLogs.length - 1].maxWeightKg;
      previousValue = currentPeriodLogs[0].maxWeightKg;
      resolvedComparisonLabel = timeframe === '7d' ? 'ล่าสุด เทียบ ต้นสัปดาห์' : 'ล่าสุด เทียบ ต้นเดือน';
    }
  }

  let deltaKg: number | null = null;
  let deltaPercent: number | null = null;
  let trend: ProgressSummary['trend'] = 'none';

  if (currentValue !== null && previousValue !== null) {
    deltaKg = Math.round((currentValue - previousValue) * 10) / 10;
    if (previousValue > 0) {
      deltaPercent = Math.round(((currentValue - previousValue) / previousValue) * 1000) / 10;
    } else {
      deltaPercent = currentValue === 0 ? 0 : null;
    }
    if (deltaKg > 0) trend = 'up';
    else if (deltaKg < 0) trend = 'down';
    else trend = 'flat';
  }

  return {
    latestWeightKg: latest.maxWeightKg,
    latestDate: latest.date,
    latestReps: latest.reps,
    latestSets: latest.sets,
    prWeightKg: prLog.maxWeightKg,
    prDate: prLog.date,
    currentPeriodValue: currentValue,
    previousPeriodValue: previousValue,
    deltaKg,
    deltaPercent,
    trend,
    comparisonLabel: resolvedComparisonLabel,
    sessionCountInPeriod,
    totalVolumeInPeriod: Math.round(totalVolumeInPeriod),
  };
}

export function buildChartSeries(params: {
  allLogs: WorkoutLog[];
  scope: ChartScope;
  exerciseId: string;
  muscleGroupId: MuscleGroupId;
  timeframe: TimeframeKey;
  referenceDate: string;
}): ChartPoint[] {
  const { allLogs, scope, exerciseId, muscleGroupId, timeframe, referenceDate } = params;

  const scopedLogs = sortLogsAsc(
    allLogs.filter((log) =>
      scope === 'exercise' ? log.exerciseId === exerciseId : log.muscleGroupId === muscleGroupId
    )
  );

  const periodLogs = filterLogsByTimeframe(scopedLogs, timeframe, referenceDate);
  if (periodLogs.length === 0) return [];

  // For daily view, plot individual entries on that date
  if (timeframe === 'daily') {
    const priorLogs = scopedLogs.filter((l) => l.date < referenceDate);
    let prevWeight: number | null = priorLogs.length > 0 ? priorLogs[priorLogs.length - 1].maxWeightKg : null;

    return periodLogs.map((log, idx) => {
      const deltaKg = prevWeight !== null ? Math.round((log.maxWeightKg - prevWeight) * 10) / 10 : null;
      const deltaPct =
        prevWeight !== null && prevWeight > 0
          ? Math.round(((log.maxWeightKg - prevWeight) / prevWeight) * 1000) / 10
          : deltaKg === 0
            ? 0
            : null;
      prevWeight = log.maxWeightKg;

      return {
        key: `${log.id}-${idx}`,
        date: log.date,
        label: `รอบ ${idx + 1}`,
        fullDateLabel: `${formatThaiDate(log.date)} (รอบที่ ${idx + 1})`,
        weightKg: log.maxWeightKg,
        reps: log.reps,
        sets: log.sets,
        exerciseName: log.exerciseName,
        deltaFromPrevKg: deltaKg,
        deltaFromPrevPercent: deltaPct,
        logCount: 1,
      };
    });
  }

  // For 12m view, group by YYYY-MM so the chart stays crisp & scannable across 12 months
  if (timeframe === '12m') {
    const byMonth = new Map<string, WorkoutLog[]>();
    for (const log of periodLogs) {
      const ym = log.date.slice(0, 7);
      const list = byMonth.get(ym) ?? [];
      list.push(log);
      byMonth.set(ym, list);
    }

    const sortedMonths = Array.from(byMonth.keys()).sort();
    let prevWeight: number | null = null;

    return sortedMonths.map((ym) => {
      const monthLogs = byMonth.get(ym) ?? [];
      // Pick best (max weight) log in that month
      let best = monthLogs[0];
      for (const l of monthLogs) {
        if (l.maxWeightKg >= best.maxWeightKg) best = l;
      }

      const deltaKg = prevWeight !== null ? Math.round((best.maxWeightKg - prevWeight) * 10) / 10 : null;
      const deltaPct =
        prevWeight !== null && prevWeight > 0
          ? Math.round(((best.maxWeightKg - prevWeight) / prevWeight) * 1000) / 10
          : deltaKg === 0
            ? 0
            : null;
      prevWeight = best.maxWeightKg;

      return {
        key: ym,
        date: best.date,
        label: formatThaiMonth(ym),
        fullDateLabel: `${formatThaiMonth(ym)} (${formatThaiDate(best.date)})`,
        weightKg: best.maxWeightKg,
        reps: best.reps,
        sets: best.sets,
        exerciseName: best.exerciseName,
        deltaFromPrevKg: deltaKg,
        deltaFromPrevPercent: deltaPct,
        logCount: monthLogs.length,
      };
    });
  }

  // For 7d and 1m views, group by YYYY-MM-DD taking peak weight per date
  const byDate = new Map<string, WorkoutLog[]>();
  for (const log of periodLogs) {
    const list = byDate.get(log.date) ?? [];
    list.push(log);
    byDate.set(log.date, list);
  }

  const sortedDates = Array.from(byDate.keys()).sort();
  let prevWeight: number | null = null;

  return sortedDates.map((dateStr) => {
    const dayLogs = byDate.get(dateStr) ?? [];
    let best = dayLogs[0];
    for (const l of dayLogs) {
      if (l.maxWeightKg >= best.maxWeightKg) best = l;
    }

    const deltaKg = prevWeight !== null ? Math.round((best.maxWeightKg - prevWeight) * 10) / 10 : null;
    const deltaPct =
      prevWeight !== null && prevWeight > 0
        ? Math.round(((best.maxWeightKg - prevWeight) / prevWeight) * 1000) / 10
        : deltaKg === 0
          ? 0
          : null;
    prevWeight = best.maxWeightKg;

    return {
      key: dateStr,
      date: dateStr,
      label: formatThaiShortDate(dateStr),
      fullDateLabel: formatThaiDate(dateStr),
      weightKg: best.maxWeightKg,
      reps: best.reps,
      sets: best.sets,
      exerciseName: best.exerciseName,
      deltaFromPrevKg: deltaKg,
      deltaFromPrevPercent: deltaPct,
      logCount: dayLogs.length,
    };
  });
}

export interface LogValidationResult {
  valid: boolean;
  error?: string;
}

export function validateWorkoutInput(input: {
  date: string;
  weight: string | number;
  reps: string | number;
  sets: string | number;
}): LogValidationResult {
  if (!input.date || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return { valid: false, error: 'กรุณาเลือกวันที่ให้ถูกต้อง' };
  }

  const weightNum = typeof input.weight === 'string' ? Number(input.weight.trim()) : input.weight;
  if (input.weight === '' || Number.isNaN(weightNum) || weightNum < 0 || weightNum > 1000) {
    return { valid: false, error: 'กรุณากรอกน้ำหนัก (kg) ระหว่าง 0 ถึง 1000' };
  }

  const repsNum = typeof input.reps === 'string' ? Number(input.reps.trim()) : input.reps;
  if (input.reps === '' || Number.isNaN(repsNum) || !Number.isInteger(repsNum) || repsNum < 1 || repsNum > 500) {
    return { valid: false, error: 'กรุณากรอกจำนวนครั้ง (Reps) เป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป' };
  }

  const setsNum = typeof input.sets === 'string' ? Number(input.sets.trim()) : input.sets;
  if (input.sets === '' || Number.isNaN(setsNum) || !Number.isInteger(setsNum) || setsNum < 1 || setsNum > 50) {
    return { valid: false, error: 'กรุณากรอกจำนวนเซต (Sets) เป็นจำนวนเต็มตั้งแต่ 1 ถึง 50' };
  }

  return { valid: true };
}

const VALID_MUSCLE_GROUP_IDS = new Set<string>(MUSCLE_GROUPS.map((g) => g.id));

export function validateBackupPayload(raw: unknown): { ok: true; data: BackupPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'ไฟล์ JSON ไม่ถูกต้อง กรุณาเลือกไฟล์สำรองจาก IRONLOG BLUE' };
  }

  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.logs)) {
    return { ok: false, error: 'ไม่พบรายการบันทึกน้ำหนัก (logs) ในไฟล์สำรอง' };
  }

  const validLogs: WorkoutLog[] = [];
  for (const item of obj.logs) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id === 'string' &&
      typeof rec.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(rec.date) &&
      typeof rec.muscleGroupId === 'string' &&
      VALID_MUSCLE_GROUP_IDS.has(rec.muscleGroupId) &&
      typeof rec.exerciseId === 'string' &&
      typeof rec.exerciseName === 'string' &&
      typeof rec.maxWeightKg === 'number' &&
      !Number.isNaN(rec.maxWeightKg) &&
      typeof rec.reps === 'number' &&
      typeof rec.sets === 'number'
    ) {
      validLogs.push({
        id: rec.id,
        date: rec.date,
        muscleGroupId: rec.muscleGroupId as MuscleGroupId,
        exerciseId: rec.exerciseId,
        exerciseName: rec.exerciseName,
        maxWeightKg: rec.maxWeightKg,
        reps: rec.reps,
        sets: rec.sets,
        note: typeof rec.note === 'string' ? rec.note : '',
        createdAt: typeof rec.createdAt === 'number' ? rec.createdAt : Date.now(),
      });
    }
  }

  const validCustomExercises: Exercise[] = [];
  if (Array.isArray(obj.customExercises)) {
    for (const ex of obj.customExercises) {
      if (!ex || typeof ex !== 'object') continue;
      const rec = ex as Record<string, unknown>;
      if (
        typeof rec.id === 'string' &&
        typeof rec.muscleGroupId === 'string' &&
        VALID_MUSCLE_GROUP_IDS.has(rec.muscleGroupId) &&
        typeof rec.name === 'string' &&
        rec.name.trim().length > 0
      ) {
        validCustomExercises.push({
          id: rec.id,
          muscleGroupId: rec.muscleGroupId as MuscleGroupId,
          name: rec.name.trim(),
          isCustom: true,
        });
      }
    }
  }

  return {
    ok: true,
    data: {
      version: 1,
      app: 'IRONLOG BLUE',
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      logs: validLogs,
      customExercises: validCustomExercises,
    },
  };
}
