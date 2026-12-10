import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_EXERCISES, MUSCLE_GROUPS, getMuscleGroupById } from './data/muscleGroups';
import type {
  AppSection,
  BackupPayload,
  ChartMode,
  ChartScope,
  Exercise,
  MuscleGroupId,
  TimeframeKey,
  WorkoutLog,
} from './types/workout';
import {
  buildChartSeries,
  calculateProgressSummary,
  filterLogsByTimeframe,
  sortLogsDesc,
  toISODate,
} from './utils/analytics';
import {
  createBackupPayload,
  loadCustomExercises,
  loadStoredLogs,
  saveCustomExercises,
  saveStoredLogs,
  triggerJsonDownload,
} from './utils/storage';
import { DataManagementView } from './components/DataManagementView';
import { Header } from './components/Header';
import { HistoryTable, type HistoryFilterScope } from './components/HistoryTable';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MuscleSidebar } from './components/MuscleSidebar';
import { ProgressChart } from './components/ProgressChart';
import { ProgressSummaryStrip } from './components/ProgressSummaryStrip';
import { QuickLogPanel } from './components/QuickLogPanel';

export default function App() {
  const [logs, setLogs] = useState<WorkoutLog[]>(() => loadStoredLogs());
  const [customExercises, setCustomExercises] = useState<Exercise[]>(() => loadCustomExercises());

  const [activeSection, setActiveSection] = useState<AppSection>('log');
  const [selectedMuscleId, setSelectedMuscleId] = useState<MuscleGroupId>('chest');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('chest-bench-press');
  const [selectedDate, setSelectedDate] = useState<string>(() => toISODate());

  const [timeframe, setTimeframe] = useState<TimeframeKey>('1m');
  const [chartMode, setChartMode] = useState<ChartMode>('line');
  const [chartScope, setChartScope] = useState<ChartScope>('exercise');
  const [historyScope, setHistoryScope] = useState<HistoryFilterScope>('muscle');

  // Sync to LocalStorage automatically
  useEffect(() => {
    saveStoredLogs(logs);
  }, [logs]);

  useEffect(() => {
    saveCustomExercises(customExercises);
  }, [customExercises]);

  const allExercises = useMemo(
    () => [...DEFAULT_EXERCISES, ...customExercises],
    [customExercises]
  );

  const selectedMuscleGroup = useMemo(
    () => getMuscleGroupById(selectedMuscleId) ?? MUSCLE_GROUPS[0],
    [selectedMuscleId]
  );

  const exercisesForSelectedMuscle = useMemo(
    () => allExercises.filter((ex) => ex.muscleGroupId === selectedMuscleId),
    [allExercises, selectedMuscleId]
  );

  const selectedExercise = useMemo(
    () =>
      exercisesForSelectedMuscle.find((ex) => ex.id === selectedExerciseId) ??
      exercisesForSelectedMuscle[0],
    [exercisesForSelectedMuscle, selectedExerciseId]
  );

  // Keep selectedExerciseId valid whenever muscle group changes
  const handleSelectMuscle = (muscleId: MuscleGroupId) => {
    setSelectedMuscleId(muscleId);
    const firstInGroup = allExercises.find((ex) => ex.muscleGroupId === muscleId);
    if (firstInGroup) {
      setSelectedExerciseId(firstInGroup.id);
    }
  };

  const latestLogForExercise = useMemo(() => {
    if (!selectedExercise) return undefined;
    const matches = sortLogsDesc(logs.filter((l) => l.exerciseId === selectedExercise.id));
    return matches[0];
  }, [logs, selectedExercise]);

  const referenceDate = timeframe === 'daily' ? selectedDate : toISODate();

  const progressSummary = useMemo(
    () =>
      calculateProgressSummary({
        allLogs: logs,
        scope: chartScope,
        exerciseId: selectedExercise?.id ?? '',
        muscleGroupId: selectedMuscleId,
        timeframe,
        referenceDate,
      }),
    [logs, chartScope, selectedExercise?.id, selectedMuscleId, timeframe, referenceDate]
  );

  const chartPoints = useMemo(
    () =>
      buildChartSeries({
        allLogs: logs,
        scope: chartScope,
        exerciseId: selectedExercise?.id ?? '',
        muscleGroupId: selectedMuscleId,
        timeframe,
        referenceDate,
      }),
    [logs, chartScope, selectedExercise?.id, selectedMuscleId, timeframe, referenceDate]
  );

  const filteredHistoryLogs = useMemo(() => {
    const timeFiltered = filterLogsByTimeframe(logs, timeframe, referenceDate);
    const scopeFiltered = timeFiltered.filter((log) => {
      if (historyScope === 'exercise') return log.exerciseId === selectedExercise?.id;
      if (historyScope === 'muscle') return log.muscleGroupId === selectedMuscleId;
      return true;
    });
    return sortLogsDesc(scopeFiltered);
  }, [logs, timeframe, referenceDate, historyScope, selectedExercise?.id, selectedMuscleId]);

  const handleSaveLog = (entry: {
    date: string;
    maxWeightKg: number;
    reps: number;
    sets: number;
    note: string;
  }) => {
    if (!selectedExercise) return;
    const newLog: WorkoutLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: entry.date,
      muscleGroupId: selectedMuscleId,
      exerciseId: selectedExercise.id,
      exerciseName: selectedExercise.name,
      maxWeightKg: entry.maxWeightKg,
      reps: entry.reps,
      sets: entry.sets,
      note: entry.note,
      createdAt: Date.now(),
    };
    setLogs((prev) => sortLogsDesc([newLog, ...prev]));
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddCustomExercise = (rawName: string): { ok: boolean; error?: string } => {
    const trimmed = rawName.trim();
    if (!trimmed) {
      return { ok: false, error: 'กรุณาพิมพ์ชื่อท่าเล่นก่อนกดเพิ่ม' };
    }
    if (trimmed.length > 80) {
      return { ok: false, error: 'ชื่อท่ายาวเกิน 80 ตัวอักษร' };
    }
    const duplicate = exercisesForSelectedMuscle.some(
      (ex) => ex.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'มีชื่อท่านี้อยู่ในหมวดนี้แล้ว' };
    }

    const newExercise: Exercise = {
      id: `custom-${selectedMuscleId}-${Date.now()}`,
      muscleGroupId: selectedMuscleId,
      name: trimmed,
      isCustom: true,
    };
    setCustomExercises((prev) => [...prev, newExercise]);
    setSelectedExerciseId(newExercise.id);
    return { ok: true };
  };

  const handleDeleteCustomExercise = (exerciseId: string) => {
    setCustomExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
    if (selectedExerciseId === exerciseId) {
      const remaining = exercisesForSelectedMuscle.filter((ex) => ex.id !== exerciseId);
      if (remaining[0]) {
        setSelectedExerciseId(remaining[0].id);
      }
    }
  };

  const handleClearAll = () => {
    setLogs([]);
  };

  const handleExportJson = () => {
    const payload = createBackupPayload(logs, customExercises);
    triggerJsonDownload(payload, `ironlog-blue-backup-${toISODate()}.json`);
  };

  const handleImportBackup = (payload: BackupPayload) => {
    setLogs(sortLogsDesc(payload.logs));
    setCustomExercises(payload.customExercises);
  };

  const summarySubject =
    chartScope === 'exercise'
      ? selectedExercise?.name ?? selectedMuscleGroup.nameTh
      : selectedMuscleGroup.nameTh;

  return (
    <div className="min-h-dvh bg-[#090D16] text-[#F8FAFC] flex flex-col">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onExportJson={handleExportJson}
      />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        {activeSection !== 'data' && (
          <MuscleSidebar
            selectedMuscleId={selectedMuscleId}
            onSelectMuscle={handleSelectMuscle}
            allExercises={allExercises}
            logs={logs}
          />
        )}

        <main className="min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-6 pb-20 md:pb-10 space-y-5">
          {/* Quick-Log & Unified Main Workspace */}
          {activeSection === 'log' && (
            <>
              <QuickLogPanel
                muscleGroup={selectedMuscleGroup}
                exercises={exercisesForSelectedMuscle}
                selectedExerciseId={selectedExercise?.id ?? ''}
                onSelectExercise={setSelectedExerciseId}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                latestLogForExercise={latestLogForExercise}
                onSaveLog={handleSaveLog}
                onAddCustomExercise={handleAddCustomExercise}
                onDeleteCustomExercise={handleDeleteCustomExercise}
              />

              <ProgressSummaryStrip
                summary={progressSummary}
                subjectLabel={summarySubject}
              />

              <ProgressChart
                points={chartPoints}
                timeframe={timeframe}
                onChangeTimeframe={setTimeframe}
                chartMode={chartMode}
                onChangeChartMode={setChartMode}
                chartScope={chartScope}
                onChangeChartScope={setChartScope}
                exerciseName={selectedExercise?.name ?? ''}
                muscleGroupName={selectedMuscleGroup.nameTh}
                hasAnyLogs={logs.length > 0}
              />

              <HistoryTable
                logs={filteredHistoryLogs}
                timeframe={timeframe}
                selectedDate={selectedDate}
                historyScope={historyScope}
                onChangeHistoryScope={setHistoryScope}
                onDeleteLog={handleDeleteLog}
                selectedExerciseName={selectedExercise?.name ?? ''}
                selectedMuscleName={selectedMuscleGroup.shortTh}
              />
            </>
          )}

          {/* Dedicated Chart Analytics View */}
          {activeSection === 'chart' && (
            <>
              <section className="rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-xs text-[#94A3B8]">
                      หมวดที่ {selectedMuscleGroup.order} · {selectedMuscleGroup.nameEn}
                    </div>
                    <h1 className="mt-0.5 font-display text-xl font-bold text-[#F8FAFC]">
                      วิเคราะห์พัฒนาการ: {selectedMuscleGroup.nameTh}
                    </h1>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="chart-exercise-select" className="text-xs text-[#94A3B8] shrink-0">
                      ท่าที่ดู:
                    </label>
                    <select
                      id="chart-exercise-select"
                      value={selectedExercise?.id ?? ''}
                      onChange={(e) => setSelectedExerciseId(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                    >
                      {exercisesForSelectedMuscle.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <ProgressSummaryStrip
                summary={progressSummary}
                subjectLabel={summarySubject}
              />

              <ProgressChart
                points={chartPoints}
                timeframe={timeframe}
                onChangeTimeframe={setTimeframe}
                chartMode={chartMode}
                onChangeChartMode={setChartMode}
                chartScope={chartScope}
                onChangeChartScope={setChartScope}
                exerciseName={selectedExercise?.name ?? ''}
                muscleGroupName={selectedMuscleGroup.nameTh}
                hasAnyLogs={logs.length > 0}
              />
            </>
          )}

          {/* Dedicated History View */}
          {activeSection === 'history' && (
            <>
              <section className="rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#F8FAFC]">
                    ประวัติการบันทึกน้ำหนักย้อนหลัง
                  </h1>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    กรองดูตามวัน, 7 วัน, 1 เดือน หรือ 12 เดือน พร้อมเปรียบเทียบสถิติ
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="เลือกช่วงเวลาประวัติ"
                    className="inline-flex rounded-lg border border-[#1E293B] bg-[#090D16] p-0.5"
                  >
                    {(
                      [
                        { id: 'daily', label: 'รายวัน' },
                        { id: '7d', label: '7 วัน' },
                        { id: '1m', label: '1 เดือน' },
                        { id: '12m', label: '12 เดือน' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTimeframe(opt.id)}
                        aria-pressed={timeframe === opt.id}
                        className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          timeframe === opt.id
                            ? 'bg-[#2563EB] text-[#F8FAFC]'
                            : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {timeframe === 'daily' && (
                    <input
                      aria-label="เลือกวันที่ดูประวัติ"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#1E293B] bg-[#090D16] px-3 py-1.5 font-mono text-xs tabular-nums text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
                    />
                  )}
                </div>
              </section>

              <HistoryTable
                logs={filteredHistoryLogs}
                timeframe={timeframe}
                selectedDate={selectedDate}
                historyScope={historyScope}
                onChangeHistoryScope={setHistoryScope}
                onDeleteLog={handleDeleteLog}
                selectedExerciseName={selectedExercise?.name ?? ''}
                selectedMuscleName={selectedMuscleGroup.shortTh}
              />
            </>
          )}

          {/* Backup & Data Management View */}
          {activeSection === 'data' && (
            <div className="mx-auto max-w-4xl">
              <DataManagementView
                logCount={logs.length}
                customExerciseCount={customExercises.length}
                onClearAll={handleClearAll}
                onExportJson={handleExportJson}
                onImportBackup={handleImportBackup}
              />
            </div>
          )}
        </main>
      </div>

      <MobileBottomNav activeSection={activeSection} onSelectSection={setActiveSection} />
    </div>
  );
}
