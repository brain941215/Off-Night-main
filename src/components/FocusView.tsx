import { Clock, Eye, Lightbulb, RefreshCw } from 'lucide-react';
import { FocusSettings } from '../types';
import { SLEEP_TIPS } from '../data/defaults';
import { formatClock, getColorTempDescriptor } from '../utils/time';
import { ToggleSwitch } from './ToggleSwitch';

interface FocusViewProps {
  focus: FocusSettings;
  bedtimeMinutes: number;
  sleepTipIndex: number;
  onUpdateFocus: (patch: Partial<FocusSettings>) => void;
  onNextTip: () => void;
}

const LEAD_OPTIONS: Array<15 | 30 | 60> = [15, 30, 60];

export function FocusView({
  focus,
  bedtimeMinutes,
  sleepTipIndex,
  onUpdateFocus,
  onNextTip,
}: FocusViewProps) {
  const autoStartClock = formatClock(bedtimeMinutes - focus.leadMinutes);
  const activeTip = SLEEP_TIPS[sleepTipIndex % SLEEP_TIPS.length];
  const tempDescriptor = getColorTempDescriptor(focus.colorTempKelvin);

  const summaryParts: string[] = [];
  if (focus.filterSocial) summaryParts.push('過濾高刺激通知');
  if (focus.emergencyOnly) summaryParts.push('保留緊急聯絡人');

  const summaryText =
    summaryParts.length > 0
      ? `將於就寢前 ${focus.leadMinutes} 分鐘（${autoStartClock}）自動${summaryParts.join('，並')}。`
      : '目前未啟用通知過濾，僅保留排程提醒。';

  return (
    <div className="animate-view-enter flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-on-surface leading-tight text-balance">
          專注與數位斷捨離
        </h1>
        <p className="text-[14px] text-on-surface-variant">
          在睡前為大腦降低資訊干擾
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Digital Declutter Card */}
        <section
          aria-label="數位斷捨離控制"
          className="lg:col-span-7 rounded-[20px] bg-surface-container border border-outline p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-on-surface">自動啟動時間</span>
              </div>
              <span className="text-[13px] text-primary font-medium font-mono tabular-nums">
                {autoStartClock}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {LEAD_OPTIONS.map((mins) => {
                const active = focus.leadMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateFocus({ leadMinutes: mins })}
                    aria-pressed={active}
                    className={`min-h-[40px] px-4 py-2 rounded-full border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container-high border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    就寢前 {mins} 分鐘
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-outline" />

          <div className="flex items-center justify-between gap-4 min-h-[48px]">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[15px] font-medium text-on-surface">
                過濾高刺激通知（社群、工作訊息）
              </span>
              <span className="text-[13px] text-on-surface-variant">
                於睡前緩衝時段自動暫停非緊急推播
              </span>
            </div>
            <ToggleSwitch
              id="filter-social-toggle"
              checked={focus.filterSocial}
              onChange={(next) => onUpdateFocus({ filterSocial: next })}
              ariaLabel="過濾高刺激通知"
            />
          </div>

          <div className="h-px bg-outline" />

          <div className="flex items-center justify-between gap-4 min-h-[48px]">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[15px] font-medium text-on-surface">
                僅允許緊急聯絡人
              </span>
              <span className="text-[13px] text-on-surface-variant">
                重要來電與家人訊息依然可以順利接通
              </span>
            </div>
            <ToggleSwitch
              id="emergency-only-toggle"
              checked={focus.emergencyOnly}
              onChange={(next) => onUpdateFocus({ emergencyOnly: next })}
              ariaLabel="僅允許緊急聯絡人"
            />
          </div>

          <div className="rounded-xl bg-primary-container/60 border border-primary/25 px-4 py-3 text-[13px] text-on-primary-container leading-relaxed">
            {summaryText}
          </div>
        </section>

        {/* Right Column: Eye-Care & Sleep Hygiene Tip */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Night Eye-Care Settings */}
          <section
            aria-label="夜間護眼設定"
            className="rounded-[20px] bg-surface-container border border-outline p-5 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-4 min-h-[44px]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Eye className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="text-[15px] font-medium text-on-surface">
                  自動開啟濾藍光與深色模式
                </span>
              </div>
              <ToggleSwitch
                id="eye-care-toggle"
                checked={focus.eyeCareEnabled}
                onChange={(next) => onUpdateFocus({ eyeCareEnabled: next })}
                ariaLabel="自動開啟濾藍光與深色模式"
              />
            </div>

            <div
              className={`flex flex-col gap-3 pt-4 border-t border-outline transition-opacity ${
                focus.eyeCareEnabled ? 'opacity-100' : 'opacity-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-on-surface">色溫調節</span>
                <span className="text-[14px] font-semibold text-primary tabular-nums">
                  {focus.colorTempKelvin}K {tempDescriptor}
                </span>
              </div>
              <input
                type="range"
                min={2700}
                max={4500}
                step={100}
                value={focus.colorTempKelvin}
                onChange={(e) =>
                  onUpdateFocus({ colorTempKelvin: Number(e.target.value) })
                }
                aria-label="色溫調節"
                className="offnight-slider warmth-slider"
              />
              <div className="flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
                <span>2700K 極暖琥珀</span>
                <span>4500K 柔和微光</span>
              </div>
            </div>
          </section>

          {/* Daily Sleep Hygiene Tip */}
          <section
            aria-label="今日睡眠衛教小貼士"
            className="rounded-[20px] bg-surface-container-low border border-outline p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <h2 className="text-[15px] font-medium text-on-surface">
                  今日睡眠衛教小貼士
                </h2>
              </div>
              <button
                type="button"
                onClick={onNextTip}
                className="min-h-[36px] px-3 py-1 rounded-full bg-surface-container-high border border-outline text-[12px] font-medium text-on-surface hover:border-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <span>換一則</span>
              </button>
            </div>
            <p className="text-[14px] font-medium text-secondary">
              {activeTip.title}
            </p>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              {activeTip.body}
            </p>
            <p className="text-[12px] text-on-surface-variant/80 tabular-nums pt-1">
              {sleepTipIndex + 1} / {SLEEP_TIPS.length}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
