import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ProgressSummary } from '../types/workout';
import { formatNumber, formatThaiDate } from '../utils/analytics';

interface ProgressSummaryStripProps {
  summary: ProgressSummary;
  subjectLabel: string;
}

export function ProgressSummaryStrip({ summary, subjectLabel }: ProgressSummaryStripProps) {
  const renderDelta = () => {
    if (summary.deltaKg === null || summary.trend === 'none') {
      return (
        <>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#64748B]">—</div>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {summary.comparisonLabel} · รอข้อมูลเทียบ
          </p>
        </>
      );
    }

    const isUp = summary.trend === 'up';
    const isDown = summary.trend === 'down';
    const sign = summary.deltaKg > 0 ? '+' : '';
    const pctText =
      summary.deltaPercent !== null ? ` (${sign}${formatNumber(summary.deltaPercent)}%)` : '';
    const statusWord = isUp ? 'เพิ่มขึ้น' : isDown ? 'ลดลง' : 'คงที่';

    return (
      <>
        <div
          className={`mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold tabular-nums ${
            isUp ? 'text-emerald-400' : isDown ? 'text-rose-400' : 'text-[#94A3B8]'
          }`}
        >
          {isUp ? (
            <ArrowUpRight className="h-5 w-5 shrink-0 self-center" aria-hidden="true" />
          ) : isDown ? (
            <ArrowDownRight className="h-5 w-5 shrink-0 self-center" aria-hidden="true" />
          ) : (
            <Minus className="h-5 w-5 shrink-0 self-center" aria-hidden="true" />
          )}
          <span>
            {sign}
            {formatNumber(summary.deltaKg)} kg
          </span>
        </div>
        <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
          <span
            className={
              isUp ? 'text-emerald-400 font-medium' : isDown ? 'text-rose-400 font-medium' : 'text-[#CBD5E1] font-medium'
            }
          >
            {statusWord}
            {pctText}
          </span>{' '}
          · {summary.comparisonLabel}
        </p>
      </>
    );
  };

  return (
    <section
      aria-label={`สรุปความก้าวหน้าของ ${subjectLabel}`}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1E293B] rounded-xl border border-[#1E293B] bg-[#111827]"
    >
      {/* 1. Latest Weight */}
      <div className="p-4 sm:p-5">
        <div className="text-xs font-medium text-[#94A3B8]">น้ำหนักล่าสุด</div>
        <div className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#F8FAFC]">
          {summary.latestWeightKg !== null ? `${formatNumber(summary.latestWeightKg)} kg` : '—'}
        </div>
        <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
          {summary.latestDate
            ? `${formatThaiDate(summary.latestDate)} · ${summary.latestSets} เซต × ${summary.latestReps} ครั้ง`
            : 'ยังไม่มีการบันทึก'}
        </p>
      </div>

      {/* 2. All-Time PR */}
      <div className="p-4 sm:p-5">
        <div className="text-xs font-medium text-[#94A3B8]">น้ำหนักสูงสุดตลอดกาล (PR)</div>
        <div className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#60A5FA]">
          {summary.prWeightKg !== null ? `${formatNumber(summary.prWeightKg)} kg` : '—'}
        </div>
        <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
          {summary.prDate ? `ทำได้เมื่อ ${formatThaiDate(summary.prDate)}` : 'สถิติสูงสุดจะอัปเดตอัตโนมัติ'}
        </p>
      </div>

      {/* 3. Period Comparison Delta */}
      <div className="p-4 sm:p-5">
        <div className="text-xs font-medium text-[#94A3B8]">ผลต่างพัฒนาการ</div>
        {renderDelta()}
      </div>

      {/* 4. Period Volume & Sessions */}
      <div className="p-4 sm:p-5">
        <div className="text-xs font-medium text-[#94A3B8]">ปริมาณการฝึกในช่วงที่เลือก</div>
        <div className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#F8FAFC]">
          {summary.sessionCountInPeriod > 0
            ? `${summary.totalVolumeInPeriod.toLocaleString('th-TH')} kg`
            : '0 kg'}
        </div>
        <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
          บันทึกแล้ว {summary.sessionCountInPeriod} ครั้งในช่วงเวลานี้
        </p>
      </div>
    </section>
  );
}
