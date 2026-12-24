import { useState } from 'react';
import { Check, Moon, PenLine, Wind, X } from 'lucide-react';
import { DailySleepLog } from '../types';
import {
  calculateSleepMinutes,
  formatClock,
  formatHoursAndMinutes,
  formatSleepWindowLabel,
  getBarRelativeBedtimeOffset,
} from '../utils/time';

interface InsightsViewProps {
  weeklyLogs: DailySleepLog[];
  activeDayIndex: number;
  targetBedtimeMinutes: number;
  onSelectDay: (idx: number) => void;
  onUpdateDayLog: (idx: number, next: DailySleepLog) => void;
}

export function InsightsView({
  weeklyLogs,
  activeDayIndex,
  targetBedtimeMinutes,
  onSelectDay,
  onUpdateDayLog,
}: InsightsViewProps) {
  const [editing, setEditing] = useState(false);

  const selectedLog = weeklyLogs[activeDayIndex] ?? weeklyLogs[0];

  // Live summary metrics
  const totalSleepMins = weeklyLogs.reduce(
    (sum, log) => sum + calculateSleepMinutes(log.bedtimeMins, log.waketimeMins),
    0
  );
  const avgSleepMins = totalSleepMins / weeklyLogs.length;

  const avgWindDownMins = Math.round(
    weeklyLogs.reduce((sum, log) => sum + log.windDownMinutes, 0) / weeklyLogs.length
  );

  const completedCount = weeklyLogs.filter((l) => l.ritualCompleted).length;
  const completionRate = Math.round((completedCount / weeklyLogs.length) * 100);

  // Chart scaling: wind-down bars visually represent actual rest rhythm + target bedtime dashed line
  const minOffset = 1350; // 22:30
  const maxOffset = 1480; // 00:40
  const targetOffset = Math.min(
    maxOffset,
    Math.max(minOffset, getBarRelativeBedtimeOffset(targetBedtimeMinutes))
  );
  const targetPercent = ((maxOffset - targetOffset) / (maxOffset - minOffset)) * 100;
  // Earlier bedtimes sit higher; later bedtimes sit lower relative to the chart top
  const clampedTargetTopPct = Math.min(82, Math.max(16, 100 - targetPercent));

  const adjustTimeField = (field: 'bedtimeMins' | 'waketimeMins', delta: number) => {
    const updated: DailySleepLog = {
      ...selectedLog,
      [field]: ((selectedLog[field] + delta) % 1440 + 1440) % 1440,
    };
    onUpdateDayLog(activeDayIndex, updated);
  };

  return (
    <div className="animate-view-enter flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-on-surface leading-tight text-balance">
          作息與緩衝紀錄
        </h1>
        <p className="text-[14px] text-on-surface-variant">
          不追求完美分數，看見規律就很好
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Weekly Rhythm Chart Card */}
        <section
          aria-label="本週入睡規律圖表"
          className="lg:col-span-7 rounded-[20px] bg-surface-container border border-outline p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[16px] font-medium text-on-surface">
              本週入睡節奏
            </span>
            <span className="text-[13px] font-medium text-primary tabular-nums">
              本週緩衝儀式達成率 {completionRate}%
            </span>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-5 text-[12px] text-on-surface-variant">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-tertiary shrink-0" aria-hidden="true" />
              <span>實際入睡時間</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-0.5 bg-primary shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                目標就寢時間 ({formatClock(targetBedtimeMinutes)})
              </span>
            </span>
          </div>

          {/* Mon–Sun Interactive Chart */}
          <div className="relative pt-4 pb-1">
            {/* Target Bedtime Dashed Line */}
            <div
              className="absolute inset-x-0 border-t border-dashed border-primary/70 pointer-events-none z-10 transition-[top] duration-200"
              style={{ top: `calc(${clampedTargetTopPct}% * 0.72 + 12px)` }}
            />

            <div className="grid grid-cols-7 gap-2 items-end h-44">
              {weeklyLogs.map((log, idx) => {
                const isSelected = idx === activeDayIndex;
                const bedOffset = Math.min(
                  maxOffset,
                  Math.max(minOffset, getBarRelativeBedtimeOffset(log.bedtimeMins))
                );
                // Earlier bedtimes -> taller bar
                const ratio = (maxOffset - bedOffset) / (maxOffset - minOffset);
                const heightPx = Math.round(42 + ratio * 84);
                return (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => onSelectDay(idx)}
                    aria-pressed={isSelected}
                    className="flex flex-col items-center gap-2.5 h-full justify-end cursor-pointer group focus-visible:outline-none"
                  >
                    <div className="w-full flex flex-col items-center justify-end h-32 relative">
                      <div
                        style={{ height: `${heightPx}px` }}
                        className={`w-4 sm:w-5 rounded-full relative transition-all duration-200 ${
                          isSelected
                            ? 'bg-secondary/90 scale-x-110'
                            : 'bg-tertiary group-hover:bg-slate-500'
                        }`}
                      >
                        {log.ritualCompleted && (
                          <span
                            className={`absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-primary transition-transform ${
                              isSelected ? 'scale-125' : ''
                            }`}
                          />
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-[12px] transition-colors ${
                        isSelected
                          ? 'text-primary font-semibold'
                          : 'text-on-surface-variant group-hover:text-on-surface'
                      }`}
                    >
                      {log.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Tooltip / Detail Box */}
          <div className="rounded-2xl bg-surface-container-low border border-outline p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <div className="text-[14px] font-medium text-on-surface tabular-nums">
                  {selectedLog.day} · 緩衝 {selectedLog.windDownMinutes} 分鐘
                  <span className="text-on-surface-variant mx-1.5" aria-hidden="true">·</span>
                  <span className="text-on-surface-variant font-normal">
                    {selectedLog.ritualCompleted ? '已完成儀式' : '未完成儀式'}
                  </span>
                </div>
                <div className="text-[13px] text-on-surface-variant tabular-nums">
                  睡眠時長 {formatHoursAndMinutes(
                    calculateSleepMinutes(selectedLog.bedtimeMins, selectedLog.waketimeMins)
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[14px] font-semibold font-mono text-primary tabular-nums">
                  {formatSleepWindowLabel(selectedLog.bedtimeMins, selectedLog.waketimeMins)}
                </span>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-surface-container-high border border-outline text-[12px] font-medium text-on-surface hover:border-primary inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {editing ? (
                    <>
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>完成</span>
                    </>
                  ) : (
                    <>
                      <PenLine className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>調整</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {editing && (
              <div className="pt-3 border-t border-outline grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] text-on-surface-variant">入睡時間</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustTimeField('bedtimeMins', -15)}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-surface-container-high border border-outline text-on-surface text-xs cursor-pointer"
                    >
                      −15
                    </button>
                    <span className="font-mono text-[13px] text-on-surface tabular-nums flex-1 text-center">
                      {formatClock(selectedLog.bedtimeMins)}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustTimeField('bedtimeMins', 15)}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-surface-container-high border border-outline text-on-surface text-xs cursor-pointer"
                    >
                      +15
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] text-on-surface-variant">起床時間</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustTimeField('waketimeMins', -15)}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-surface-container-high border border-outline text-on-surface text-xs cursor-pointer"
                    >
                      −15
                    </button>
                    <span className="font-mono text-[13px] text-on-surface tabular-nums flex-1 text-center">
                      {formatClock(selectedLog.waketimeMins)}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustTimeField('waketimeMins', 15)}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-surface-container-high border border-outline text-on-surface text-xs cursor-pointer"
                    >
                      +15
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] text-on-surface-variant">儀式完成狀態</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDayLog(activeDayIndex, {
                        ...selectedLog,
                        ritualCompleted: !selectedLog.ritualCompleted,
                      })
                    }
                    className={`min-h-[36px] px-3 rounded-lg border text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      selectedLog.ritualCompleted
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container-high border-outline text-on-surface-variant'
                    }`}
                  >
                    {selectedLog.ritualCompleted && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{selectedLog.ritualCompleted ? '已完成緩衝儀式' : '標記為已完成'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Sleep Summary Cards */}
        <section aria-label="睡眠摘要數據" className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-[20px] bg-surface-container border border-outline p-5 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-on-surface-variant">平均睡眠時長</span>
              <span className="text-2xl sm:text-[26px] font-semibold text-on-surface tabular-nums leading-tight">
                {formatHoursAndMinutes(avgSleepMins)}
              </span>
              <span className="text-[13px] text-on-surface-variant mt-0.5">
                依你的本週打卡紀錄
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-surface-container-high border border-outline flex items-center justify-center shrink-0">
              <Moon className="w-6 h-6 text-primary" aria-hidden="true" />
            </div>
          </div>

          <div className="rounded-[20px] bg-surface-container border border-outline p-5 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-on-surface-variant">平均睡前緩衝</span>
              <span className="text-2xl sm:text-[26px] font-semibold text-primary tabular-nums leading-tight">
                {avgWindDownMins} 分鐘
              </span>
              <span className="text-[13px] text-on-surface-variant mt-0.5">
                比上週更從容地放慢步調了
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-surface-container-high border border-outline flex items-center justify-center shrink-0">
              <Wind className="w-6 h-6 text-secondary" aria-hidden="true" />
            </div>
          </div>

          <div className="rounded-[20px] bg-surface-container-low border border-outline p-5 flex flex-col gap-2">
            <span className="text-[14px] font-medium text-on-surface">
              本週小提醒
            </span>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              這週有 {completedCount} 天完成了睡前緩衝儀式。即使偶爾晚睡，只要把步調慢慢拉回來，就已經很棒了。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
