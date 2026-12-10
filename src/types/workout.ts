export type MuscleGroupId =
  | 'chest'
  | 'back'
  | 'front_side_delts'
  | 'rear_delts'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings_glutes'
  | 'calves'
  | 'abs_core'
  | 'neck_jaw'
  | 'jawline_facial'
  | 'forearms_wrists';

export interface MuscleGroup {
  id: MuscleGroupId;
  order: number;
  nameTh: string;
  nameEn: string;
  shortTh: string;
  isTargetedAccessory?: boolean;
  accessoryNote?: string;
}

export interface Exercise {
  id: string;
  muscleGroupId: MuscleGroupId;
  name: string;
  isCustom?: boolean;
  isTargetedAccessory?: boolean;
  accessoryNote?: string;
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  muscleGroupId: MuscleGroupId;
  exerciseId: string;
  exerciseName: string;
  maxWeightKg: number;
  reps: number;
  sets: number;
  note: string;
  createdAt: number;
}

export type TimeframeKey = 'daily' | '7d' | '1m' | '12m';
export type ChartMode = 'line' | 'bar';
export type ChartScope = 'exercise' | 'muscle';
export type AppSection = 'log' | 'chart' | 'history' | 'data';

export interface ProgressSummary {
  latestWeightKg: number | null;
  latestDate: string | null;
  latestReps: number | null;
  latestSets: number | null;
  prWeightKg: number | null;
  prDate: string | null;
  currentPeriodValue: number | null;
  previousPeriodValue: number | null;
  deltaKg: number | null;
  deltaPercent: number | null;
  trend: 'up' | 'down' | 'flat' | 'none';
  comparisonLabel: string;
  sessionCountInPeriod: number;
  totalVolumeInPeriod: number;
}

export interface ChartPoint {
  key: string;
  date: string;
  label: string;
  fullDateLabel: string;
  weightKg: number;
  reps: number;
  sets: number;
  exerciseName: string;
  deltaFromPrevKg: number | null;
  deltaFromPrevPercent: number | null;
  logCount: number;
}

export interface BackupPayload {
  version: 1;
  app: 'IRONLOG BLUE';
  exportedAt: string;
  logs: WorkoutLog[];
  customExercises: Exercise[];
}
