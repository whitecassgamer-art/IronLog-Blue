import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, Trash2 } from 'lucide-react';
import type { Exercise, MuscleGroup, WorkoutLog } from '../types/workout';
import { formatNumber, formatThaiDate, toISODate, validateWorkoutInput } from '../utils/analytics';

interface QuickLogPanelProps {
  muscleGroup: MuscleGroup;
  exercises: Exercise[];
  selectedExerciseId: string;
  onSelectExercise: (id: string) => void;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  latestLogForExercise: WorkoutLog | undefined;
  onSaveLog: (entry: {
    date: string;
    maxWeightKg: number;
    reps: number;
    sets: number;
    note: string;
  }) => void;
  onAddCustomExercise: (name: string) => { ok: boolean; error?: string };
  onDeleteCustomExercise: (exerciseId: string) => void;
}

export function QuickLogPanel({
  muscleGroup,
  exercises,
  selectedExerciseId,
  onSelectExercise,
  selectedDate,
  onSelectDate,
  latestLogForExercise,
  onSaveLog,
  onAddCustomExercise,
  onDeleteCustomExercise,
}: QuickLogPanelProps) {
  const [weight, setWeight] = useState<string>('60');
  const [reps, setReps] = useState<string>('8');
  const [sets, setSets] = useState<string>('4');
  const [note, setNote] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [savedFeedback, setSavedFeedback] = useState<string>('');

  const [showAddExercise, setShowAddExercise] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [addExerciseError, setAddExerciseError] = useState('');

  const selectedExercise = exercises.find((e) => e.id === selectedExerciseId) ?? exercises[0];

  // Auto-prefill from the latest log of the selected exercise so gym logging takes 1 tap
  useEffect(() => {
    if (latestLogForExercise) {
      setWeight(String(latestLogForExercise.maxWeightKg));
      setReps(String(latestLogForExercise.reps));
      setSets(String(latestLogForExercise.sets));
    } else if (muscleGroup.isTargetedAccessory) {
      setWeight('0');
      setReps('15');
      setSets('3');
    } else {
      setWeight('40');
      setReps('10');
      setSets('4');
    }
    setFormError('');
  }, [selectedExerciseId, latestLogForExercise?.id, muscleGroup.isTargetedAccessory]);

  useEffect(() => {
    if (!savedFeedback) return;
    const timer = window.setTimeout(() => setSavedFeedback(''), 3200);
    return () => window.clearTimeout(timer);
  }, [savedFeedback]);

  const adjustWeight = (delta: number) => {
    const current = Number(weight) || 0;
    const next = Math.max(0, Math.round((current + delta) * 10) / 10);
    setWeight(String(next));
    setFormError('');
  };

  const adjustInt = (currentVal: string, delta: number, min: number, max: number, setter: (v: string) => void) => {
    const current = parseInt(currentVal, 10) || min;
    const next = Math.max(min, Math.min(max, current + delta));
    setter(String(next));
    setFormError('');
  };

  const handleSubmitLog = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateWorkoutInput({
      date: selectedDate,
      weight,
      reps,
      sets,
    });

    if (!validation.valid) {
      setFormError(validation.error || 'กรุณาตรวจสอบข้อมูลที่กรอก');
      return;
    }

    const weightNum = Math.round(Number(weight) * 10) / 10;
    const repsNum = parseInt(reps, 10);
    const setsNum = parseInt(sets, 10);

    onSaveLog({
      date: selectedDate,
      maxWeightKg: weightNum,
      reps: repsNum,
      sets: setsNum,
      note: note.trim(),
    });

    setNote('');
    setFormError('');
    setSavedFeedback(
      `บันทึก ${selectedExercise?.name ?? ''} ${formatNumber(weightNum)} kg (${setsNum}×${repsNum}) เรียบร้อย`
    );
  };

  const handleAddExerciseSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = onAddCustomExercise(newExerciseName);
    if (!result.ok) {
      setAddExerciseError(result.error || 'ไม่สามารถเพิ่มท่าได้');
      return;
    }
    setNewExerciseName('');
    setAddExerciseError('');
    setShowAddExercise(false);
  };

  const todayIso = toISODate();

  return (
    <section
      aria-labelledby="quick-log-heading"
      className="rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:p-6"
    >
      {/* Top heading row: Selected Muscle Group & Date Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between pb-4 border-b border-[#1E293B]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-[#94A3B8]">
            <span>หมวดที่ {muscleGroup.order}</span>
            <span aria-hidden="true">·</span>
            <span>{muscleGroup.nameEn}</span>
            {muscleGroup.isTargetedAccessory && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#60A5FA] font-medium">{muscleGroup.accessoryNote}</span>
              </>
            )}
          </div>
          <h1
            id="quick-log-heading"
            className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]"
          >
            {muscleGroup.nameTh}
          </h1>
        </div>

        {/* Date selector */}
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="workout-date" className="text-xs font-medium text-[#94A3B8] shrink-0">
            วันที่ฝึก
          </label>
          <input
            id="workout-date"
            type="date"
            value={selectedDate}
            onChange={(e) => onSelectDate(e.target.value)}
            className="min-h-[44px] rounded-lg border border-[#1E293B] bg-[#090D16] px-3 py-2 font-mono text-sm tabular-nums text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
          />
          {selectedDate !== todayIso && (
            <button
              type="button"
              onClick={() => onSelectDate(todayIso)}
              className="min-h-[44px] rounded-lg border border-[#1E293B] bg-[#090D16] px-3 py-2 text-xs font-medium text-[#60A5FA] hover:border-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
            >
              วันนี้
            </button>
          )}
        </div>
      </div>

      {/* Step 1: Exercise Selection */}
      <div className="py-4 border-b border-[#1E293B]">
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#94A3B8]">
            เลือกท่าเล่น ({exercises.length} ท่า)
          </span>
          <button
            type="button"
            onClick={() => {
              setShowAddExercise((prev) => !prev);
              setAddExerciseError('');
            }}
            aria-expanded={showAddExercise}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#60A5FA] hover:bg-[#2563EB]/15 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAddExercise ? 'ปิดช่องเพิ่มท่า' : 'เพิ่มท่าใหม่ในหมวดนี้'}</span>
          </button>
        </div>

        {/* Exercise list as clean segmented buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
          {exercises.map((exercise) => {
            const isSelected = exercise.id === selectedExercise?.id;
            return (
              <div key={exercise.id} className="flex items-stretch gap-1">
                <button
                  type="button"
                  onClick={() => onSelectExercise(exercise.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[44px] flex-1 flex-col justify-center rounded-lg px-3.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    isSelected
                      ? 'bg-[#2563EB] text-[#F8FAFC]'
                      : 'border border-[#1E293B] bg-[#090D16] text-[#CBD5E1] hover:border-[#3B82F6]/60 hover:text-[#F8FAFC]'
                  }`}
                >
                  <span className="text-sm font-medium leading-snug">{exercise.name}</span>
                  {(exercise.accessoryNote || exercise.isCustom) && (
                    <span
                      className={`mt-0.5 text-[11px] ${
                        isSelected ? 'text-[#DBEAFE]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {exercise.isCustom ? 'ท่าที่เพิ่มเอง' : exercise.accessoryNote}
                    </span>
                  )}
                </button>
                {exercise.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomExercise(exercise.id)}
                    aria-label={`ลบท่า ${exercise.name}`}
                    title={`ลบท่า ${exercise.name}`}
                    className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-lg border border-[#1E293B] bg-[#090D16] text-[#94A3B8] hover:border-rose-500/50 hover:text-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Inline Add Custom Exercise Form */}
        {showAddExercise && (
          <form
            onSubmit={handleAddExerciseSubmit}
            className="mt-3 pt-3 border-t border-[#1E293B] flex flex-col sm:flex-row gap-2"
          >
            <div className="flex-1">
              <label htmlFor="new-exercise-input" className="sr-only">
                ชื่อท่าใหม่ในหมวด {muscleGroup.nameTh}
              </label>
              <input
                id="new-exercise-input"
                type="text"
                value={newExerciseName}
                onChange={(e) => {
                  setNewExerciseName(e.target.value);
                  setAddExerciseError('');
                }}
                placeholder={`พิมพ์ชื่อท่าใหม่สำหรับ${muscleGroup.shortTh} เช่น Incline Cable Fly...`}
                className="min-h-[44px] w-full rounded-lg border border-[#1E293B] bg-[#090D16] px-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
              {addExerciseError && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {addExerciseError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
            >
              เพิ่มท่านี้
            </button>
          </form>
        )}
      </div>

      {/* Step 2: Fast Weight / Reps / Sets Input & Save */}
      <form onSubmit={handleSubmitLog} className="pt-4" noValidate>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-sm font-semibold text-[#F8FAFC]">
            บันทึกท่า: <span className="text-[#60A5FA]">{selectedExercise?.name}</span>
          </div>
          {latestLogForExercise ? (
            <div className="text-xs text-[#94A3B8] tabular-nums">
              ครั้งล่าสุด {formatThaiDate(latestLogForExercise.date)} ·{' '}
              <span className="font-mono font-semibold text-[#F8FAFC]">
                {formatNumber(latestLogForExercise.maxWeightKg)} kg
              </span>{' '}
              ({latestLogForExercise.sets} เซต × {latestLogForExercise.reps} ครั้ง)
            </div>
          ) : (
            <div className="text-xs text-[#94A3B8]">ยังไม่มีประวัติของท่านี้</div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Weight kg */}
          <div>
            <label
              htmlFor="input-weight"
              className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
            >
              น้ำหนักสูงสุด (kg)
            </label>
            <div className="flex items-stretch rounded-lg border border-[#1E293B] bg-[#090D16] focus-within:border-[#3B82F6]">
              <button
                type="button"
                onClick={() => adjustWeight(-2.5)}
                aria-label="ลดน้ำหนัก 2.5 กิโลกรัม"
                className="flex min-h-[48px] w-11 items-center justify-center border-r border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-l-lg"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                id="input-weight"
                type="number"
                inputMode="decimal"
                step="0.5"
                min="0"
                max="1000"
                value={weight}
                onChange={(e) => {
                  setWeight(e.target.value);
                  setFormError('');
                }}
                className="w-full min-w-0 bg-transparent px-2 text-center font-mono text-xl font-bold tabular-nums text-[#60A5FA] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => adjustWeight(2.5)}
                aria-label="เพิ่มน้ำหนัก 2.5 กิโลกรัม"
                className="flex min-h-[48px] w-11 items-center justify-center border-l border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-r-lg"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Reps */}
          <div>
            <label
              htmlFor="input-reps"
              className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
            >
              จำนวนครั้ง (Reps)
            </label>
            <div className="flex items-stretch rounded-lg border border-[#1E293B] bg-[#090D16] focus-within:border-[#3B82F6]">
              <button
                type="button"
                onClick={() => adjustInt(reps, -1, 1, 500, setReps)}
                aria-label="ลดจำนวนครั้ง 1 ครั้ง"
                className="flex min-h-[48px] w-11 items-center justify-center border-r border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-l-lg"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                id="input-reps"
                type="number"
                inputMode="numeric"
                min="1"
                max="500"
                value={reps}
                onChange={(e) => {
                  setReps(e.target.value);
                  setFormError('');
                }}
                className="w-full min-w-0 bg-transparent px-2 text-center font-mono text-xl font-bold tabular-nums text-[#F8FAFC] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => adjustInt(reps, 1, 1, 500, setReps)}
                aria-label="เพิ่มจำนวนครั้ง 1 ครั้ง"
                className="flex min-h-[48px] w-11 items-center justify-center border-l border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-r-lg"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Sets */}
          <div>
            <label
              htmlFor="input-sets"
              className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
            >
              จำนวนเซต (Sets)
            </label>
            <div className="flex items-stretch rounded-lg border border-[#1E293B] bg-[#090D16] focus-within:border-[#3B82F6]">
              <button
                type="button"
                onClick={() => adjustInt(sets, -1, 1, 50, setSets)}
                aria-label="ลดจำนวนเซต 1 เซต"
                className="flex min-h-[48px] w-11 items-center justify-center border-r border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-l-lg"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                id="input-sets"
                type="number"
                inputMode="numeric"
                min="1"
                max="50"
                value={sets}
                onChange={(e) => {
                  setSets(e.target.value);
                  setFormError('');
                }}
                className="w-full min-w-0 bg-transparent px-2 text-center font-mono text-xl font-bold tabular-nums text-[#F8FAFC] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => adjustInt(sets, 1, 1, 50, setSets)}
                aria-label="เพิ่มจำนวนเซต 1 เซต"
                className="flex min-h-[48px] w-11 items-center justify-center border-l border-[#1E293B] text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC] transition-colors rounded-r-lg"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Note & Primary Submit Row */}
        <div className="mt-3 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="input-note" className="sr-only">
              โน้ตสั้นๆ (ไม่บังคับ)
            </label>
            <input
              id="input-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={140}
              placeholder="โน้ตสั้นๆ เช่น ฟอร์มนิ่ง, เพิ่มแผ่น 2.5 kg, พัก 2 นาที..."
              className="min-h-[48px] w-full rounded-lg border border-[#1E293B] bg-[#090D16] px-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:bg-[#3B82F6] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            บันทึกการฝึก
          </button>
        </div>

        {formError && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-rose-400">
            {formError}
          </p>
        )}

        {savedFeedback && (
          <p
            role="status"
            className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#60A5FA]"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{savedFeedback}</span>
          </p>
        )}
      </form>
    </section>
  );
}
