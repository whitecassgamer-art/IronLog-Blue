import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BarChart3, LineChart, Minus } from 'lucide-react';
import type { ChartMode, ChartPoint, ChartScope, TimeframeKey } from '../types/workout';
import { formatNumber } from '../utils/analytics';

interface ProgressChartProps {
  points: ChartPoint[];
  timeframe: TimeframeKey;
  onChangeTimeframe: (tf: TimeframeKey) => void;
  chartMode: ChartMode;
  onChangeChartMode: (mode: ChartMode) => void;
  chartScope: ChartScope;
  onChangeChartScope: (scope: ChartScope) => void;
  exerciseName: string;
  muscleGroupName: string;
  hasAnyLogs: boolean;
}

const TIMEFRAME_OPTIONS: { id: TimeframeKey; label: string }[] = [
  { id: 'daily', label: 'รายวัน' },
  { id: '7d', label: '7 วัน' },
  { id: '1m', label: '1 เดือน' },
  { id: '12m', label: '12 เดือน' },
];

export function ProgressChart({
  points,
  timeframe,
  onChangeTimeframe,
  chartMode,
  onChangeChartMode,
  chartScope,
  onChangeChartScope,
  exerciseName,
  muscleGroupName,
  hasAnyLogs,
}: ProgressChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    setActiveIndex(points.length > 0 ? points.length - 1 : null);
  }, [points.length, timeframe, chartScope, exerciseName, muscleGroupName]);

  const inspectedIndex =
    activeIndex !== null && activeIndex >= 0 && activeIndex < points.length
      ? activeIndex
      : points.length > 0
        ? points.length - 1
        : null;
  const inspectedPoint = inspectedIndex !== null ? points[inspectedIndex] : null;

  // SVG Coordinate system
  const svgWidth = 760;
  const svgHeight = 290;
  const padLeft = 54;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 42;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const weights = points.map((p) => p.weightKg);
  const rawMax = weights.length > 0 ? Math.max(...weights) : 100;
  const rawMin = weights.length > 0 ? Math.min(...weights) : 0;

  let yMin: number;
  let yMax: number;
  if (chartMode === 'bar') {
    yMin = 0;
    yMax = Math.max(10, Math.ceil((rawMax + Math.max(5, rawMax * 0.15)) / 5) * 5);
  } else if (rawMax === rawMin) {
    yMin = Math.max(0, Math.floor((rawMin - 10) / 5) * 5);
    yMax = Math.ceil((rawMax + 10) / 5) * 5;
  } else {
    yMin = Math.max(0, Math.floor((rawMin - (rawMax - rawMin) * 0.25) / 5) * 5);
    yMax = Math.ceil((rawMax + Math.max(5, (rawMax - rawMin) * 0.2)) / 5) * 5;
  }
  if (yMax <= yMin) {
    yMax = yMin + 10;
  }

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = yMin + (yMax - yMin) * t;
    const y = padTop + plotH - t * plotH;
    return { val: Math.round(val * 10) / 10, y };
  });

  const getX = (index: number) => {
    if (points.length <= 1) return padLeft + plotW / 2;
    if (chartMode === 'bar') {
      const slot = plotW / points.length;
      return padLeft + slot * index + slot / 2;
    }
    return padLeft + (index / (points.length - 1)) * plotW;
  };

  const getY = (weightKg: number) => {
    const ratio = (weightKg - yMin) / (yMax - yMin);
    return padTop + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.weightKg).toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${getX(points.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const barWidth =
    points.length > 0 ? Math.max(14, Math.min(44, (plotW / points.length) * 0.56)) : 28;

  // Reduce X-axis tick overlap when many points
  const maxVisibleXLabels = 7;
  const xLabelStride =
    points.length <= maxVisibleXLabels ? 1 : Math.ceil(points.length / maxVisibleXLabels);

  const renderPointDelta = (point: ChartPoint) => {
    if (point.deltaFromPrevKg === null) {
      return <span className="text-[#94A3B8]">จุดเริ่มต้นช่วงนี้</span>;
    }
    if (point.deltaFromPrevKg > 0) {
      return (
        <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            +{formatNumber(point.deltaFromPrevKg)} kg เพิ่มขึ้น
            {point.deltaFromPrevPercent !== null ? ` (+${formatNumber(point.deltaFromPrevPercent)}%)` : ''}
          </span>
        </span>
      );
    }
    if (point.deltaFromPrevKg < 0) {
      return (
        <span className="inline-flex items-center gap-1 font-medium text-rose-400">
          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {formatNumber(point.deltaFromPrevKg)} kg ลดลง
            {point.deltaFromPrevPercent !== null ? ` (${formatNumber(point.deltaFromPrevPercent)}%)` : ''}
          </span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-medium text-[#CBD5E1]">
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>0 kg เท่าเดิม</span>
      </span>
    );
  };

  return (
    <section
      aria-labelledby="progress-chart-heading"
      className="rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:p-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pb-4 border-b border-[#1E293B]">
        <div className="min-w-0">
          <h2 id="progress-chart-heading" className="font-display text-lg font-bold text-[#F8FAFC]">
            กราฟพัฒนาการน้ำหนัก
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8] truncate">
            {chartScope === 'exercise' ? `รายท่า · ${exerciseName}` : `รายหมวดกล้ามเนื้อ · ${muscleGroupName}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scope switch */}
          <div
            role="group"
            aria-label="ขอบเขตข้อมูลกราฟ"
            className="inline-flex rounded-lg border border-[#1E293B] bg-[#090D16] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeChartScope('exercise')}
              aria-pressed={chartScope === 'exercise'}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                chartScope === 'exercise'
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              รายท่า
            </button>
            <button
              type="button"
              onClick={() => onChangeChartScope('muscle')}
              aria-pressed={chartScope === 'muscle'}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                chartScope === 'muscle'
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              รายหมวด
            </button>
          </div>

          {/* Timeframe switch */}
          <div
            role="group"
            aria-label="ช่วงเวลาย้อนหลัง"
            className="inline-flex rounded-lg border border-[#1E293B] bg-[#090D16] p-0.5"
          >
            {TIMEFRAME_OPTIONS.map((opt) => {
              const active = timeframe === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTimeframe(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Line / Bar switch */}
          <div
            role="group"
            aria-label="รูปแบบกราฟ"
            className="inline-flex rounded-lg border border-[#1E293B] bg-[#090D16] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeChartMode('line')}
              aria-pressed={chartMode === 'line'}
              aria-label="กราฟเส้น"
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                chartMode === 'line'
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">เส้น</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeChartMode('bar')}
              aria-pressed={chartMode === 'bar'}
              aria-label="กราฟแท่ง"
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                chartMode === 'bar'
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">แท่ง</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Point Inspector Bar */}
      {inspectedPoint ? (
        <div
          data-testid="chart-inspector"
          className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#1E293B] pb-3 text-xs sm:text-sm"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-medium text-[#94A3B8]">{inspectedPoint.fullDateLabel}</span>
            <span aria-hidden="true" className="text-[#334155]">
              ·
            </span>
            <span className="font-mono text-base font-bold tabular-nums text-[#60A5FA]">
              {formatNumber(inspectedPoint.weightKg)} kg
            </span>
            <span className="text-xs text-[#94A3B8] tabular-nums">
              ({inspectedPoint.sets} เซต × {inspectedPoint.reps} ครั้ง)
            </span>
            {chartScope === 'muscle' && (
              <>
                <span aria-hidden="true" className="text-[#334155]">
                  ·
                </span>
                <span className="text-xs text-[#CBD5E1]">{inspectedPoint.exerciseName}</span>
              </>
            )}
          </div>
          <div className="text-xs sm:text-sm tabular-nums">{renderPointDelta(inspectedPoint)}</div>
        </div>
      ) : null}

      {/* Chart Canvas or Empty State */}
      {points.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm font-medium text-[#F8FAFC]">
            ยังไม่มีข้อมูลกราฟในช่วงเวลานี้
          </p>
          <p className="mt-1 max-w-md text-xs text-[#94A3B8]">
            {hasAnyLogs
              ? 'ลองเปลี่ยนช่วงเวลาเป็น 1 เดือน / 12 เดือน หรือบันทึกน้ำหนักใหม่สำหรับท่านี้ด้านบน'
              : 'เลือกส่วนกล้ามเนื้อและท่าที่เล่น กรอกน้ำหนักแล้วกดบันทึกการฝึก เพื่อเริ่มสร้างกราฟพัฒนาการของคุณ'}
          </p>
        </div>
      ) : (
        <div className="mt-3 w-full">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={`กราฟแสดงพัฒนาการน้ำหนักของ ${chartScope === 'exercise' ? exerciseName : muscleGroupName}`}
            className="h-[230px] sm:h-[280px] w-full select-none overflow-visible"
          >
            <defs>
              <linearGradient id="ironlogBlueArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="ironlogBarFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines and Y-axis labels */}
            {yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={padLeft}
                  x2={svgWidth - padRight}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="#1E293B"
                  strokeWidth="1"
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  fill="#94A3B8"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatNumber(tick.val)}
                </text>
              </g>
            ))}

            {/* Unit label */}
            <text
              x={padLeft - 10}
              y={14}
              textAnchor="end"
              fill="#64748B"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              kg
            </text>

            {/* Line Chart Mode */}
            {chartMode === 'line' && (
              <>
                {points.length >= 2 && (
                  <path d={areaPath} fill="url(#ironlogBlueArea)" />
                )}
                {points.length >= 2 && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.75"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}
                {/* Vertical guide on active point */}
                {inspectedIndex !== null && (
                  <line
                    x1={getX(inspectedIndex)}
                    x2={getX(inspectedIndex)}
                    y1={padTop}
                    y2={padTop + plotH}
                    stroke="#60A5FA"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Interactive Data Points */}
                {points.map((pt, i) => {
                  const cx = getX(i);
                  const cy = getY(pt.weightKg);
                  const isSelected = inspectedIndex === i;
                  return (
                    <g
                      key={pt.key}
                      tabIndex={0}
                      role="button"
                      aria-label={`${pt.fullDateLabel} น้ำหนัก ${formatNumber(pt.weightKg)} กิโลกรัม`}
                      onMouseEnter={() => setActiveIndex(i)}
                      onFocus={() => setActiveIndex(i)}
                      onClick={() => setActiveIndex(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveIndex(i);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* Generous invisible hit area */}
                      <circle cx={cx} cy={cy} r={18} fill="transparent" />
                      {isSelected && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={10}
                          fill="#3B82F6"
                          fillOpacity="0.22"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 5.5 : 4}
                        fill={isSelected ? '#60A5FA' : '#090D16'}
                        stroke="#3B82F6"
                        strokeWidth={isSelected ? 2.5 : 2.25}
                      />
                    </g>
                  );
                })}
              </>
            )}

            {/* Bar Chart Mode */}
            {chartMode === 'bar' &&
              points.map((pt, i) => {
                const cx = getX(i);
                const y = getY(pt.weightKg);
                const h = Math.max(4, padTop + plotH - y);
                const isSelected = inspectedIndex === i;
                return (
                  <g
                    key={pt.key}
                    tabIndex={0}
                    role="button"
                    aria-label={`${pt.fullDateLabel} น้ำหนัก ${formatNumber(pt.weightKg)} กิโลกรัม`}
                    onMouseEnter={() => setActiveIndex(i)}
                    onFocus={() => setActiveIndex(i)}
                    onClick={() => setActiveIndex(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveIndex(i);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={cx - barWidth / 2}
                      y={y}
                      width={barWidth}
                      height={h}
                      rx={4}
                      fill={isSelected ? '#60A5FA' : 'url(#ironlogBarFill)'}
                      fillOpacity={isSelected ? 1 : 0.78}
                    />
                  </g>
                );
              })}

            {/* X-Axis Labels */}
            {points.map((pt, i) => {
              const showLabel =
                i === 0 || i === points.length - 1 || i % xLabelStride === 0;
              if (!showLabel) return null;
              const isSelected = inspectedIndex === i;
              return (
                <text
                  key={`x-${pt.key}`}
                  x={getX(i)}
                  y={svgHeight - 12}
                  textAnchor="middle"
                  fill={isSelected ? '#60A5FA' : '#94A3B8'}
                  fontSize="11"
                  fontWeight={isSelected ? '600' : '400'}
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>
          <p className="mt-1 text-right text-[11px] text-[#64748B]">
            ชี้หรือแตะจุดบนกราฟเพื่อดูวันที่ น้ำหนัก และส่วนต่างจากครั้งก่อนหน้า
          </p>
        </div>
      )}
    </section>
  );
}
