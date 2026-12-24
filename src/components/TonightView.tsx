import { ChevronRight, Moon, Volume2 } from 'lucide-react';
import { ReminderStyle, RitualItem, SoundscapeId } from '../types';
import { SOUNDSCAPE_OPTIONS } from '../data/defaults';
import {
  formatClock,
  formatCountdownPhrase,
  formatTraditionalDateLabel,
  getMinutesUntilBedtime,
} from '../utils/time';
import { soundEngine } from '../utils/audio';
import { SleepDial } from './SleepDial';
import { ToggleSwitch } from './ToggleSwitch';

interface TonightViewProps {
  bedtimeMinutes: number;
  waketimeMinutes: number;
  reminderEnabled: boolean;
  reminderStyle: ReminderStyle;
  ritualList: RitualItem[];
  soundscape: SoundscapeId;
  onAdjustBedtime: (nextMinutes: number) => void;
  onAdjustWaketime: (nextMinutes: number) => void;
  onToggleReminder: (next: boolean) => void;
  onSelectReminderStyle: (style: ReminderStyle) => void;
  onStartWindDown: () => void;
  onNavigateRitual: () => void;
}

export function TonightView({
  bedtimeMinutes,
  waketimeMinutes,
  reminderEnabled,
  reminderStyle,
  ritualList,
  soundscape,
  onAdjustBedtime,
  onAdjustWaketime,
  onToggleReminder,
  onSelectReminderStyle,
  onStartWindDown,
  onNavigateRitual,
}: TonightViewProps) {
  const todayLabel = formatTraditionalDateLabel();
  const diffMins = getMinutesUntilBedtime(bedtimeMinutes);
  const countdown = formatCountdownPhrase(diffMins);
  const totalRitualMins = ritualList.reduce((sum, item) => sum + item.minutes, 0);
  const windDownStartMins = bedtimeMinutes - totalRitualMins;
  const activeSoundscapeLabel =
    SOUNDSCAPE_OPTIONS.find((s) => s.id === soundscape)?.label ?? '雨聲白噪音';

  const handleSelectStyle = (style: ReminderStyle) => {
    onSelectReminderStyle(style);
    if (style === '柔和風鈴') {
      soundEngine.playWindChime();
    } else if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([80, 60, 80]);
    }
  };

  return (
    <div className="animate-view-enter flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[13px] font-medium text-on-surface-variant tabular-nums">
            {todayLabel}
          </p>
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-on-surface leading-tight text-balance">
            今晚的休息計畫
          </h1>
        </div>
        <span className="hidden sm:inline text-[13px] text-on-surface-variant whitespace-nowrap shrink-0">
          建議 {formatClock(windDownStartMins)} 開始緩衝
        </span>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Sleep Dial */}
        <div className="lg:col-span-7">
          <SleepDial
            bedtimeMinutes={bedtimeMinutes}
            waketimeMinutes={waketimeMinutes}
            onAdjustBedtime={onAdjustBedtime}
            onAdjustWaketime={onAdjustWaketime}
          />
        </div>

        {/* Right Column: Countdown, Gentle Reminder, Ritual Summary & CTA */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Countdown Banner */}
          <div className="rounded-2xl bg-surface-container-low border border-outline px-4 py-3.5 flex items-center gap-3">
            <Moon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <p className="text-[14px] sm:text-[15px] text-on-surface leading-relaxed">
              {countdown.isBedtimeSoon && countdown.value === '現在' ? (
                <>
                  <span className="text-primary font-semibold">現在</span>{' '}
                  {countdown.unitLabel}
                </>
              ) : (
                <>
                  距離建議就寢還有{' '}
                  <span className="text-primary font-semibold tabular-nums">
                    {countdown.value}
                  </span>
                  {countdown.unitLabel ? ` ${countdown.unitLabel}` : ''}
                </>
              )}
            </p>
          </div>

          {/* Gentle Reminder Card */}
          <div className="rounded-[20px] bg-surface-container border border-outline p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[15px] font-medium text-on-surface">
                  就寢前 15 分鐘溫柔提醒
                </span>
                <span className="text-[13px] text-on-surface-variant">
                  {reminderEnabled
                    ? `已啟用 · ${reminderStyle}`
                    : '提醒已暫時關閉'}
                </span>
              </div>
              <ToggleSwitch
                id="reminder-toggle"
                checked={reminderEnabled}
                onChange={onToggleReminder}
                ariaLabel="就寢前 15 分鐘溫柔提醒"
              />
            </div>

            {reminderEnabled && (
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline">
                {(['柔和風鈴', '輕柔震動'] as ReminderStyle[]).map((style) => {
                  const active = reminderStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => handleSelectStyle(style)}
                      aria-pressed={active}
                      className={`min-h-[40px] px-4 py-2 rounded-full border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-primary-container border-primary text-on-primary-container'
                          : 'bg-surface-container-high border-outline text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {style === '柔和風鈴' && (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{style}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tonight's Wind-Down Summary */}
          <button
            type="button"
            onClick={onNavigateRitual}
            className="w-full text-left rounded-[20px] bg-surface-container border border-outline p-5 hover:border-outline-variant transition-colors flex flex-col gap-3 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] font-medium text-on-surface">
                今晚的 Me-Time 儀式
              </span>
              <span className="text-[13px] text-primary font-medium inline-flex items-center gap-0.5 whitespace-nowrap shrink-0">
                編輯順序
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant tabular-nums">
              總緩衝 {totalRitualMins} 分鐘 · {ritualList.length} 個步驟 · {activeSoundscapeLabel}
            </p>
            <div className="flex items-center gap-2 text-[13px] text-on-surface overflow-x-auto no-scrollbar">
              {ritualList.map((step, idx) => (
                <span key={step.id} className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                  <span className="font-medium">{step.kind}</span>
                  <span className="text-on-surface-variant tabular-nums">{step.minutes} 分</span>
                  {idx < ritualList.length - 1 && (
                    <span className="text-outline-variant" aria-hidden="true">→</span>
                  )}
                </span>
              ))}
            </div>
          </button>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onStartWindDown}
            className="w-full min-h-[54px] px-6 py-3.5 rounded-[18px] bg-primary hover:bg-primary-hover text-on-primary text-[16px] font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <Moon className="w-5 h-5" aria-hidden="true" />
            <span>開始睡前緩衝</span>
          </button>
        </div>
      </div>
    </div>
  );
}
