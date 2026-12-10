import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { MUSCLE_GROUPS } from '../data/muscleGroups';
import type { Exercise, MuscleGroupId, WorkoutLog } from '../types/workout';

interface MuscleSidebarProps {
  selectedMuscleId: MuscleGroupId;
  onSelectMuscle: (id: MuscleGroupId) => void;
  allExercises: Exercise[];
  logs: WorkoutLog[];
}

export function MuscleSidebar({
  selectedMuscleId,
  onSelectMuscle,
  allExercises,
  logs,
}: MuscleSidebarProps) {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filteredGroups = trimmed
    ? MUSCLE_GROUPS.filter(
        (g) =>
          g.nameTh.toLowerCase().includes(trimmed) ||
          g.nameEn.toLowerCase().includes(trimmed) ||
          g.shortTh.toLowerCase().includes(trimmed) ||
          allExercises.some(
            (ex) => ex.muscleGroupId === g.id && ex.name.toLowerCase().includes(trimmed)
          )
      )
    : MUSCLE_GROUPS;

  const logCountByMuscle = logs.reduce<Record<string, number>>((acc, log) => {
    acc[log.muscleGroupId] = (acc[log.muscleGroupId] || 0) + 1;
    return acc;
  }, {});

  const exerciseCountByMuscle = allExercises.reduce<Record<string, number>>((acc, ex) => {
    acc[ex.muscleGroupId] = (acc[ex.muscleGroupId] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      {/* Mobile horizontal scrollable muscle selector */}
      <div className="lg:hidden border-b border-[#1E293B] bg-[#090D16] px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-[#94A3B8]">
            เลือกส่วนกล้ามเนื้อ · ครบ {MUSCLE_GROUPS.length} หมวด
          </span>
        </div>
        <div
          role="tablist"
          aria-label="หมวดกล้ามเนื้อ"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {MUSCLE_GROUPS.map((group) => {
            const isSelected = group.id === selectedMuscleId;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectMuscle(group.id)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  isSelected
                    ? 'bg-[#2563EB] text-[#F8FAFC]'
                    : 'border border-[#1E293B] bg-[#111827] text-[#94A3B8] hover:border-[#334155] hover:text-[#F8FAFC]'
                }`}
              >
                <span>{group.order}. {group.shortTh}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop left sidebar */}
      <aside
        aria-label="คลังส่วนกล้ามเนื้อทั้ง 13 หมวด"
        className="hidden lg:flex lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] w-[276px] shrink-0 flex-col border-r border-[#1E293B] bg-[#090D16]"
      >
        <div className="p-4 border-b border-[#1E293B]">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">ส่วนกล้ามเนื้อ</h2>
            <span className="text-xs text-[#94A3B8] tabular-nums">{MUSCLE_GROUPS.length} หมวด</span>
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <label htmlFor="muscle-search" className="sr-only">
              ค้นหากล้ามเนื้อหรือชื่อท่า
            </label>
            <input
              id="muscle-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหากล้ามเนื้อหรือท่า..."
              className="w-full rounded-lg border border-[#1E293B] bg-[#111827] py-2 pl-9 pr-8 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="ล้างคำค้นหากล้ามเนื้อ"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredGroups.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[#94A3B8]">
              ไม่พบหมวดกล้ามเนื้อที่ตรงกับ "{query}"
            </p>
          ) : (
            filteredGroups.map((group) => {
              const isSelected = group.id === selectedMuscleId;
              const exCount = exerciseCountByMuscle[group.id] || 0;
              const logCount = logCountByMuscle[group.id] || 0;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onSelectMuscle(group.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`group flex w-full flex-col rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    isSelected
                      ? 'bg-[#2563EB]/18 text-[#F8FAFC] ring-1 ring-inset ring-[#3B82F6]/50'
                      : 'text-[#CBD5E1] hover:bg-[#111827] hover:text-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-semibold leading-snug ${
                        isSelected ? 'text-[#60A5FA]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {group.order}. {group.shortTh}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#94A3B8]">
                      {exCount} ท่า
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                    <span className="truncate">{group.nameEn}</span>
                    {logCount > 0 && (
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#60A5FA]">
                        {logCount} บันทึก
                      </span>
                    )}
                  </div>
                  {group.isTargetedAccessory && (
                    <span className="mt-1 text-[11px] text-[#60A5FA]/90">
                      ท่าเฉพาะจุด / เสริม
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
