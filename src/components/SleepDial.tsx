import React, { useRef, useState } from 'react';
import { Minus, Moon, Plus, Sun, Sunrise } from 'lucide-react';
import {
  angleToDialMinutes,
  calculateSleepMinutes,
  formatClock,
  getSleepQualityLabel,
  minutesToDialAngle,
} from '../utils/time';

interface SleepDialProps {
  bedtimeMinutes: number;
  waketimeMinutes: number;
  onAdjustBedtime: (nextMinutes: number) => void;
  onAdjustWaketime: (nextMinutes: number) => void;
}

const DIAL_SIZE = 280;
const CENTER = DIAL_SIZE / 2;
const RADIUS = 104;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function polarToCartesian(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

export function SleepDial({
  bedtimeMinutes,
  waketimeMinutes,
  onAdjustBedtime,
  onAdjustWaketime,
}: SleepDialProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<'bed' | 'wake' | null>(null);

  const sleepMinutes = calculateSleepMinutes(bedtimeMinutes, waketimeMinutes);
  const sleepHours = (sleepMinutes / 60).toFixed(1);
  const qualityLabel = getSleepQualityLabel(sleepMinutes);

  const startAngle = minutesToDialAngle(bedtimeMinutes);
  const arcFraction = Math.min(1, Math.max(0.12, sleepMinutes / 720));
  const arcLength = arcFraction * CIRCUMFERENCE;

  const bedHandle = polarToCartesian(startAngle, RADIUS);
  const wakeAngle = (startAngle + arcFraction * 360) % 360;
  const wakeHandle = polarToCartesian(wakeAngle, RADIUS);

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!draggingHandle || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

    if (draggingHandle === 'bed') {
      const next = angleToDialMinutes(angle, bedtimeMinutes);
      if (next !== bedtimeMinutes) onAdjustBedtime(next);
    } else {
      const next = angleToDialMinutes(angle, waketimeMinutes);
      if (next !== waketimeMinutes) onAdjustWaketime(next);
    }
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle) return;
    handlePointerMove(e.clientX, e.clientY);
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingHandle && svgRef.current) {
      try {
        svgRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    setDraggingHandle(null);
  };

  const startDrag = (handle: 'bed' | 'wake') => (e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    setDraggingHandle(handle);
    if (svgRef.current) {
      try {
        svgRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    }
  };

  // Subtle 12-hour tick marks
  const ticks = Array.from({ length: 12 }, (_, idx) => {
    const angle = idx * 30;
    const outer = polarToCartesian(angle, RADIUS - 16);
    const inner = polarToCartesian(angle, idx % 3 === 0 ? RADIUS - 24 : RADIUS - 20);
    return { idx, x1: outer.x, y1: outer.y, x2: inner.x, y2: inner.y, major: idx % 3 === 0 };
  });

  const cardinalLabels = [
    { label: '12', angle: 0 },
    { label: '3', angle: 90 },
    { label: '6', angle: 180 },
    { label: '9', angle: 270 },
  ];

  return (
    <div className="rounded-[20px] bg-surface-container border border-outline p-5 sm:p-6 flex flex-col items-center gap-6">
      <div className="w-full flex items-center justify-between gap-2">
        <span className="text-[15px] font-medium text-on-surface">智慧睡眠目標</span>
        <span className="text-[13px] text-on-surface-variant">可拖曳圓環上的月亮或晨光調整</span>
      </div>

      {/* Circular Sleep Ring */}
      <div className="relative w-64 h-64 sm:w-[280px] sm:h-[280px] flex items-center justify-center select-none touch-none">
        <div className="absolute inset-8 rounded-full bg-primary/15 blur-2xl pointer-events-none" />

        <svg
          ref={svgRef}
          viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
          className="w-full h-full overflow-visible"
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="睡眠目標時間圓環"
        >
          {/* Base Ring Track */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="#283548"
            strokeWidth="16"
          />

          {/* Subtle Clock Ticks */}
          {ticks.map((t) => (
            <line
              key={t.idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.major ? '#64748B' : '#334155'}
              strokeWidth={t.major ? 2 : 1.2}
              strokeLinecap="round"
            />
          ))}

          {/* Cardinal Numbers */}
          {cardinalLabels.map((c) => {
            const pos = polarToCartesian(c.angle, RADIUS - 35);
            return (
              <text
                key={c.label}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-on-surface-variant text-[11px] font-mono tabular-nums pointer-events-none"
              >
                {c.label}
              </text>
            );
          })}

          {/* Sleep Window Arc */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${CIRCUMFERENCE}`}
            transform={`rotate(${startAngle - 90} ${CENTER} ${CENTER})`}
            className="transition-[stroke-dasharray] duration-150 ease-out"
          />

          {/* Bedtime Handle */}
          <g
            transform={`translate(${bedHandle.x}, ${bedHandle.y})`}
            onPointerDown={startDrag('bed')}
            className="cursor-grab active:cursor-grabbing"
            role="slider"
            aria-label="拖曳調整就寢時間"
            aria-valuenow={bedtimeMinutes}
          >
            <circle r="20" fill="transparent" />
            <circle
              r="15"
              fill="#1E293B"
              stroke="#FBBF24"
              strokeWidth="2.5"
              className="transition-transform"
            />
            <foreignObject x="-9" y="-9" width="18" height="18" className="pointer-events-none">
              <div className="w-full h-full flex items-center justify-center text-primary">
                <Moon className="w-3.5 h-3.5" strokeWidth={2.2} />
              </div>
            </foreignObject>
          </g>

          {/* Waketime Handle */}
          <g
            transform={`translate(${wakeHandle.x}, ${wakeHandle.y})`}
            onPointerDown={startDrag('wake')}
            className="cursor-grab active:cursor-grabbing"
            role="slider"
            aria-label="拖曳調整起床時間"
            aria-valuenow={waketimeMinutes}
          >
            <circle r="20" fill="transparent" />
            <circle
              r="15"
              fill="#1E293B"
              stroke="#E3C281"
              strokeWidth="2.5"
              className="transition-transform"
            />
            <foreignObject x="-9" y="-9" width="18" height="18" className="pointer-events-none">
              <div className="w-full h-full flex items-center justify-center text-secondary">
                <Sunrise className="w-3.5 h-3.5" strokeWidth={2.2} />
              </div>
            </foreignObject>
          </g>
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none gap-1">
          <span className="text-xs text-on-surface-variant">目標睡眠時長</span>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-semibold text-on-surface tabular-nums tracking-tight leading-none">
              {sleepHours}
            </span>
            <span className="text-[15px] font-medium text-primary">小時</span>
          </div>
          <span className="text-xs text-on-surface-variant mt-1">{qualityLabel}</span>
        </div>
      </div>

      {/* Bedtime & Wake Time Readout Cards with +/- 15 min Controls */}
      <div className="w-full grid grid-cols-2 gap-3">
        {/* Bedtime */}
        <div className="rounded-2xl bg-surface-container-low border border-outline p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-on-surface-variant">預計就寢</span>
              <span className="text-xl sm:text-2xl font-semibold text-on-surface font-mono tabular-nums leading-tight">
                {formatClock(bedtimeMinutes)}
              </span>
            </div>
            <Moon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAdjustBedtime(bedtimeMinutes - 15)}
              aria-label="提早就寢 15 分鐘"
              className="min-h-[42px] rounded-xl bg-surface-container-high border border-outline text-on-surface hover:border-primary active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustBedtime(bedtimeMinutes + 15)}
              aria-label="延後就寢 15 分鐘"
              className="min-h-[42px] rounded-xl bg-surface-container-high border border-outline text-on-surface hover:border-primary active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Waketime */}
        <div className="rounded-2xl bg-surface-container-low border border-outline p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-on-surface-variant">預計起床</span>
              <span className="text-xl sm:text-2xl font-semibold text-on-surface font-mono tabular-nums leading-tight">
                {formatClock(waketimeMinutes)}
              </span>
            </div>
            <Sun className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAdjustWaketime(waketimeMinutes - 15)}
              aria-label="提早起床 15 分鐘"
              className="min-h-[42px] rounded-xl bg-surface-container-high border border-outline text-on-surface hover:border-primary active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustWaketime(waketimeMinutes + 15)}
              aria-label="延後起床 15 分鐘"
              className="min-h-[42px] rounded-xl bg-surface-container-high border border-outline text-on-surface hover:border-primary active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
