import { Trash2 } from 'lucide-react';
import { getMuscleGroupById } from '../data/muscleGroups';
import type { TimeframeKey, WorkoutLog } from '../types/workout';
import { formatNumber, formatThaiDate } from '../utils/analytics';

export type HistoryFilterScope = 'exercise' | 'muscle' | 'all';

interface HistoryTableProps {
  logs: WorkoutLog[];
  timeframe: TimeframeKey;
  selectedDate: string;
  historyScope: HistoryFilterScope;
  onChangeHistoryScope: (scope: HistoryFilterScope) => void;
  onDeleteLog: (id: string) => void;
  selectedExerciseName: string;
  selectedMuscleName: string;
}

const TIMEFRAME_TITLES: Record<TimeframeKey, string> = {
  daily: 'บันทึกประจำวันที่เลือก',
  '7d': 'ประวัติย้อนหลัง 7 วัน',
  '1m': 'ประวัติย้อนหลัง 1 เดือน',
  '12m': 'ประวัติย้อนหลัง 12 เดือน',
};

export function HistoryTable({
  logs,
  timeframe,
  selectedDate,
  historyScope,
  onChangeHistoryScope,
  onDeleteLog,
  selectedExerciseName,
  selectedMuscleName,
}: HistoryTableProps) {
  const subtitle =
    timeframe === 'daily'
      ? `${formatThaiDate(selectedDate)} · ${logs.length} รายการ`
      : `${logs.length} รายการ`;

  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-xl border border-[#1E293B] bg-[#111827]"
    >
      {/* Header bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#1E293B] p-4 sm:p-5">
        <div>
          <h2 id="history-heading" className="font-display text-lg font-bold text-[#F8FAFC]">
            {TIMEFRAME_TITLES[timeframe]}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
            {subtitle}
            {historyScope === 'exercise' && ` · ท่า ${selectedExerciseName}`}
            {historyScope === 'muscle' && ` · หมวด${selectedMuscleName}`}
            {historyScope === 'all' && ' · ทุกหมวดกล้ามเนื้อ'}
          </p>
        </div>

        {/* Scope filter buttons */}
        <div
          role="group"
          aria-label="ตัวกรองขอบเขตประวัติการฝึก"
          className="inline-flex self-start rounded-lg border border-[#1E293B] bg-[#090D16] p-0.5"
        >
          {(
            [
              { id: 'exercise', label: 'ท่านี้' },
              { id: 'muscle', label: 'หมวดนี้' },
              { id: 'all', label: 'ทั้งหมด' },
            ] as const
          ).map((item) => {
            const active = historyScope === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeHistoryScope(item.id)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {logs.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#CBD5E1]">ยังไม่มีรายการบันทึกในช่วงนี้</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            กรอกน้ำหนัก จำนวนครั้ง และจำนวนเซตในช่องบันทึกด่วน หรือเปลี่ยนตัวกรองช่วงเวลาและขอบเขตด้านบน
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E293B] text-xs font-medium text-[#94A3B8]">
                  <th className="py-3 pl-5 pr-3 font-medium">วันที่</th>
                  <th className="py-3 px-3 font-medium">ท่าเล่น / กล้ามเนื้อ</th>
                  <th className="py-3 px-3 text-right font-medium">น้ำหนักสูงสุด</th>
                  <th className="py-3 px-3 text-right font-medium">เซต × ครั้ง</th>
                  <th className="py-3 px-3 font-medium">โน้ต</th>
                  <th className="py-3 pl-3 pr-5 text-right font-medium">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {logs.map((log) => {
                  const group = getMuscleGroupById(log.muscleGroupId);
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-[#090D16]/60 transition-colors"
                    >
                      <td className="whitespace-nowrap py-3 pl-5 pr-3 font-mono text-xs tabular-nums text-[#94A3B8]">
                        {formatThaiDate(log.date)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-[#F8FAFC]">{log.exerciseName}</div>
                        <div className="text-xs text-[#94A3B8]">
                          {group?.shortTh ?? log.muscleGroupId}
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3 px-3 text-right font-mono text-base font-bold tabular-nums text-[#60A5FA]">
                        {formatNumber(log.maxWeightKg)} kg
                      </td>
                      <td className="whitespace-nowrap py-3 px-3 text-right font-mono text-sm tabular-nums text-[#F8FAFC]">
                        {log.sets} × {log.reps}
                      </td>
                      <td className="max-w-[260px] truncate py-3 px-3 text-xs text-[#94A3B8]">
                        {log.note || '—'}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteLog(log.id)}
                          aria-label={`ลบรายการ ${log.exerciseName} วันที่ ${formatThaiDate(log.date)}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#64748B] hover:bg-rose-500/10 hover:text-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact List Rows */}
          <ul className="divide-y divide-[#1E293B] md:hidden">
            {logs.map((log) => {
              const group = getMuscleGroupById(log.muscleGroupId);
              return (
                <li key={log.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-[#94A3B8] tabular-nums">
                      {formatThaiDate(log.date)} · {group?.shortTh ?? log.muscleGroupId}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#F8FAFC]">
                      {log.exerciseName}
                    </div>
                    <div className="mt-1 flex items-baseline gap-3 font-mono tabular-nums">
                      <span className="text-base font-bold text-[#60A5FA]">
                        {formatNumber(log.maxWeightKg)} kg
                      </span>
                      <span className="text-xs text-[#CBD5E1]">
                        {log.sets} เซต × {log.reps} ครั้ง
                      </span>
                    </div>
                    {log.note && (
                      <p className="mt-1 text-xs text-[#94A3B8]">{log.note}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    aria-label={`ลบรายการ ${log.exerciseName} วันที่ ${formatThaiDate(log.date)}`}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
