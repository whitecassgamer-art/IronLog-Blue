import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_EXERCISES, MUSCLE_GROUPS } from '../data/muscleGroups';
import {
  buildChartSeries,
  calculateProgressSummary,
  filterLogsByTimeframe,
  validateBackupPayload,
  validateWorkoutInput,
} from './analytics';
import type { WorkoutLog } from '../types/workout';

test('includes all 13 muscle groups and targeted accessory notes for neck/jawline', () => {
  assert.equal(MUSCLE_GROUPS.length, 13);
  const groupIds = new Set(MUSCLE_GROUPS.map((g) => g.id));
  for (const g of MUSCLE_GROUPS) {
    const exercisesInGroup = DEFAULT_EXERCISES.filter((e) => e.muscleGroupId === g.id);
    assert.ok(exercisesInGroup.length >= 1, `Muscle group ${g.id} must have at least 1 default exercise`);
  }
  assert.ok(groupIds.has('neck_jaw'));
  assert.ok(groupIds.has('jawline_facial'));
  assert.ok(groupIds.has('forearms_wrists'));

  const neckGroup = MUSCLE_GROUPS.find((g) => g.id === 'neck_jaw');
  const jawlineGroup = MUSCLE_GROUPS.find((g) => g.id === 'jawline_facial');
  assert.equal(neckGroup?.isTargetedAccessory, true);
  assert.equal(jawlineGroup?.isTargetedAccessory, true);
});

test('calculates PR, latest weight, and period comparison delta (+5 kg / +8.3%) accurately', () => {
  const refDate = '2026-12-09';
  const logs: WorkoutLog[] = [
    {
      id: '1',
      date: '2026-10-25', // previous 1m period (30..59 days before Dec 9)
      muscleGroupId: 'chest',
      exerciseId: 'chest-bench-press',
      exerciseName: 'Barbell Bench Press',
      maxWeightKg: 60,
      reps: 8,
      sets: 4,
      note: '',
      createdAt: 1000,
    },
    {
      id: '2',
      date: '2026-12-05', // current 1m period
      muscleGroupId: 'chest',
      exerciseId: 'chest-bench-press',
      exerciseName: 'Barbell Bench Press',
      maxWeightKg: 65,
      reps: 8,
      sets: 4,
      note: 'ดีมาก',
      createdAt: 2000,
    },
  ];

  const summary = calculateProgressSummary({
    allLogs: logs,
    scope: 'exercise',
    exerciseId: 'chest-bench-press',
    muscleGroupId: 'chest',
    timeframe: '1m',
    referenceDate: refDate,
  });

  assert.equal(summary.latestWeightKg, 65);
  assert.equal(summary.prWeightKg, 65);
  assert.equal(summary.deltaKg, 5);
  assert.equal(summary.deltaPercent, 8.3);
  assert.equal(summary.trend, 'up');
  assert.equal(summary.sessionCountInPeriod, 1);
  assert.equal(summary.totalVolumeInPeriod, 65 * 8 * 4);
});

test('handles flat (0 kg) and negative deltas cleanly', () => {
  const refDate = '2026-12-09';
  const flatLogs: WorkoutLog[] = [
    {
      id: 'a',
      date: '2026-12-01', // previous 7d
      muscleGroupId: 'quads',
      exerciseId: 'quads-back-squat',
      exerciseName: 'Barbell Back Squat',
      maxWeightKg: 100,
      reps: 5,
      sets: 5,
      note: '',
      createdAt: 1,
    },
    {
      id: 'b',
      date: '2026-12-08', // current 7d
      muscleGroupId: 'quads',
      exerciseId: 'quads-back-squat',
      exerciseName: 'Barbell Back Squat',
      maxWeightKg: 100,
      reps: 5,
      sets: 5,
      note: '',
      createdAt: 2,
    },
  ];

  const flatSummary = calculateProgressSummary({
    allLogs: flatLogs,
    scope: 'exercise',
    exerciseId: 'quads-back-squat',
    muscleGroupId: 'quads',
    timeframe: '7d',
    referenceDate: refDate,
  });
  assert.equal(flatSummary.deltaKg, 0);
  assert.equal(flatSummary.deltaPercent, 0);
  assert.equal(flatSummary.trend, 'flat');

  const downLogs: WorkoutLog[] = [
    flatLogs[0],
    { ...flatLogs[1], maxWeightKg: 95 },
  ];
  const downSummary = calculateProgressSummary({
    allLogs: downLogs,
    scope: 'exercise',
    exerciseId: 'quads-back-squat',
    muscleGroupId: 'quads',
    timeframe: '7d',
    referenceDate: refDate,
  });
  assert.equal(downSummary.deltaKg, -5);
  assert.equal(downSummary.deltaPercent, -5);
  assert.equal(downSummary.trend, 'down');
});

test('builds chart series with point-to-point deltaFromPrevKg across 1m and 12m', () => {
  const refDate = '2026-12-09';
  const sampleLogs: WorkoutLog[] = [
    { id: 'l1', date: '2026-01-15', muscleGroupId: 'chest', exerciseId: 'chest-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 60, reps: 8, sets: 4, note: '', createdAt: 1 },
    { id: 'l2', date: '2026-04-15', muscleGroupId: 'chest', exerciseId: 'chest-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 70, reps: 8, sets: 4, note: '', createdAt: 2 },
    { id: 'l3', date: '2026-08-15', muscleGroupId: 'chest', exerciseId: 'chest-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 80, reps: 6, sets: 4, note: '', createdAt: 3 },
    { id: 'l4', date: '2026-11-20', muscleGroupId: 'chest', exerciseId: 'chest-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 85, reps: 6, sets: 4, note: '', createdAt: 4 },
    { id: 'l5', date: '2026-12-04', muscleGroupId: 'chest', exerciseId: 'chest-incline-db-press', exerciseName: 'Incline Dumbbell Press', maxWeightKg: 30, reps: 10, sets: 4, note: '', createdAt: 5 },
    { id: 'l6', date: '2026-12-09', muscleGroupId: 'chest', exerciseId: 'chest-bench-press', exerciseName: 'Barbell Bench Press', maxWeightKg: 90, reps: 6, sets: 4, note: '', createdAt: 6 },
  ];

  const dailyLogs = filterLogsByTimeframe(sampleLogs, 'daily', refDate);
  const weekLogs = filterLogsByTimeframe(sampleLogs, '7d', refDate);
  const monthLogs = filterLogsByTimeframe(sampleLogs, '1m', refDate);
  const yearLogs = filterLogsByTimeframe(sampleLogs, '12m', refDate);

  assert.equal(dailyLogs.length, 1);
  assert.equal(weekLogs.length, 2);
  assert.equal(monthLogs.length, 3);
  assert.equal(yearLogs.length, 6);

  const chart12m = buildChartSeries({
    allLogs: sampleLogs,
    scope: 'exercise',
    exerciseId: 'chest-bench-press',
    muscleGroupId: 'chest',
    timeframe: '12m',
    referenceDate: refDate,
  });

  assert.equal(chart12m.length, 5);
  assert.equal(chart12m[0].deltaFromPrevKg, null);
  assert.equal(chart12m[chart12m.length - 1].deltaFromPrevKg, 5);
  assert.equal(chart12m[chart12m.length - 1].weightKg, 90);

  const muscleSeries = buildChartSeries({
    allLogs: sampleLogs,
    scope: 'muscle',
    exerciseId: 'chest-bench-press',
    muscleGroupId: 'chest',
    timeframe: '1m',
    referenceDate: refDate,
  });
  assert.equal(muscleSeries.length, 3);
});

test('validates workout log input and JSON backup payload safely', () => {
  assert.equal(
    validateWorkoutInput({ date: '2026-12-09', weight: '80', reps: '8', sets: '4' }).valid,
    true
  );
  assert.equal(
    validateWorkoutInput({ date: '2026-12-09', weight: '0', reps: '20', sets: '3' }).valid,
    true
  );
  assert.equal(
    validateWorkoutInput({ date: '2026-12-09', weight: '-5', reps: '8', sets: '4' }).valid,
    false
  );
  assert.equal(
    validateWorkoutInput({ date: '2026-12-09', weight: '80', reps: '0', sets: '4' }).valid,
    false
  );

  const badImport = validateBackupPayload({ hello: 'world' });
  assert.equal(badImport.ok, false);

  const goodImport = validateBackupPayload({
    version: 1,
    app: 'IRONLOG BLUE',
    exportedAt: '2026-12-09T00:00:00.000Z',
    logs: [
      {
        id: 'log-1',
        date: '2026-12-09',
        muscleGroupId: 'chest',
        exerciseId: 'chest-bench-press',
        exerciseName: 'Barbell Bench Press',
        maxWeightKg: 85,
        reps: 8,
        sets: 4,
        note: 'test',
        createdAt: 12345,
      },
    ],
    customExercises: [
      {
        id: 'custom-1',
        muscleGroupId: 'chest',
        name: 'Incline Cable Fly',
        isCustom: true,
      },
    ],
  });
  assert.equal(goodImport.ok, true);
  if (goodImport.ok) {
    assert.equal(goodImport.data.logs.length, 1);
    assert.equal(goodImport.data.customExercises.length, 1);
  }
});
