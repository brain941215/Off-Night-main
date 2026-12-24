import { useEffect, useState } from 'react';
import { AppState, DailySleepLog, FocusSettings, NavTab } from './types';
import { SLEEP_TIPS, loadSavedState, saveState } from './data/defaults';
import { getTodayWeekdayIndex, normalizeMinutes } from './utils/time';
import { DesktopTopBar, MobileBottomNav } from './components/Navigation';
import { TonightView } from './components/TonightView';
import { RitualView } from './components/RitualView';
import { FocusView } from './components/FocusView';
import { InsightsView } from './components/InsightsView';
import { ImmersiveOverlay } from './components/ImmersiveOverlay';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<NavTab>('tonight');
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Subtle warm eye-care screen tint calculation (2700K warmest -> 4500K softest)
  const warmthRatio = Math.max(
    0,
    Math.min(1, (4500 - state.focus.colorTempKelvin) / (4500 - 2700))
  );
  const tintAlpha = state.focus.eyeCareEnabled
    ? Number((0.02 + warmthRatio * 0.14).toFixed(3))
    : 0;

  const updateFocus = (patch: Partial<FocusSettings>) => {
    setState((prev) => ({
      ...prev,
      focus: { ...prev.focus, ...patch },
    }));
  };

  const handleAdjustBedtime = (nextMins: number) => {
    setState((prev) => ({
      ...prev,
      bedtimeMinutes: normalizeMinutes(nextMins),
    }));
  };

  const handleAdjustWaketime = (nextMins: number) => {
    setState((prev) => ({
      ...prev,
      waketimeMinutes: normalizeMinutes(nextMins),
    }));
  };

  const handleUpdateDayLog = (idx: number, nextLog: DailySleepLog) => {
    setState((prev) => {
      const nextLogs = [...prev.weeklyLogs];
      nextLogs[idx] = nextLog;
      return { ...prev, weeklyLogs: nextLogs };
    });
  };

  const handleWakeUpLog = (
    windDownMinutes: number,
    sleepStartMins: number,
    wakeMins: number
  ) => {
    const todayIdx = getTodayWeekdayIndex();
    const todayName = state.weeklyLogs[todayIdx]?.day ?? '今日';
    setState((prev) => {
      const nextLogs = [...prev.weeklyLogs];
      nextLogs[todayIdx] = {
        ...nextLogs[todayIdx],
        bedtimeMins: sleepStartMins,
        waketimeMins: wakeMins,
        windDownMinutes,
        ritualCompleted: true,
      };
      return {
        ...prev,
        weeklyLogs: nextLogs,
        activeLogDayIndex: todayIdx,
      };
    });
    setOverlayOpen(false);
    setActiveTab('insights');
    setToastMessage(`早安，已為你更新${todayName}的睡眠與緩衝紀錄`);
  };

  const handleStartWindDown = () => {
    setOverlayOpen(true);
  };

  return (
    <div className="min-h-dvh flex flex-col relative">
      {/* Dynamic Eye-Care Warmth Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-50 transition-all duration-300"
        style={{ backgroundColor: `rgba(251, 146, 60, ${tintAlpha})` }}
      />

      {/* Desktop Top Bar (3-zone contract) */}
      <DesktopTopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onStartWindDown={handleStartWindDown}
      />

      {/* Mobile Compact Brand Bar */}
      <div className="lg:hidden flex items-center justify-between px-5 pt-5 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('tonight')}
          className="text-[18px] font-semibold tracking-tight text-primary cursor-pointer"
        >
          OffNight
        </button>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 lg:px-8 pt-4 lg:pt-8 pb-24 lg:pb-12">
        {activeTab === 'tonight' && (
          <TonightView
            bedtimeMinutes={state.bedtimeMinutes}
            waketimeMinutes={state.waketimeMinutes}
            reminderEnabled={state.reminderEnabled}
            reminderStyle={state.reminderStyle}
            ritualList={state.ritualList}
            soundscape={state.soundscape}
            onAdjustBedtime={handleAdjustBedtime}
            onAdjustWaketime={handleAdjustWaketime}
            onToggleReminder={(next) =>
              setState((prev) => ({ ...prev, reminderEnabled: next }))
            }
            onSelectReminderStyle={(style) =>
              setState((prev) => ({ ...prev, reminderStyle: style }))
            }
            onStartWindDown={handleStartWindDown}
            onNavigateRitual={() => setActiveTab('ritual')}
          />
        )}

        {activeTab === 'ritual' && (
          <RitualView
            ritualList={state.ritualList}
            customModules={state.customModules}
            soundscape={state.soundscape}
            onUpdateRitualList={(next) =>
              setState((prev) => ({ ...prev, ritualList: next }))
            }
            onUpdateCustomModules={(next) =>
              setState((prev) => ({ ...prev, customModules: next }))
            }
            onSelectSoundscape={(soundscape) =>
              setState((prev) => ({ ...prev, soundscape }))
            }
            onStartRitual={handleStartWindDown}
          />
        )}

        {activeTab === 'focus' && (
          <FocusView
            focus={state.focus}
            bedtimeMinutes={state.bedtimeMinutes}
            sleepTipIndex={state.sleepTipIndex}
            onUpdateFocus={updateFocus}
            onNextTip={() =>
              setState((prev) => ({
                ...prev,
                sleepTipIndex: (prev.sleepTipIndex + 1) % SLEEP_TIPS.length,
              }))
            }
          />
        )}

        {activeTab === 'insights' && (
          <InsightsView
            weeklyLogs={state.weeklyLogs}
            activeDayIndex={state.activeLogDayIndex}
            targetBedtimeMinutes={state.bedtimeMinutes}
            onSelectDay={(idx) =>
              setState((prev) => ({ ...prev, activeLogDayIndex: idx }))
            }
            onUpdateDayLog={handleUpdateDayLog}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Immersive Ritual Execution & Sleeping Mode Overlay */}
      <ImmersiveOverlay
        open={overlayOpen}
        ritualList={state.ritualList}
        soundscape={state.soundscape}
        bedtimeMinutes={state.bedtimeMinutes}
        onClose={() => setOverlayOpen(false)}
        onWakeUpLog={handleWakeUpLog}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-8 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-surface-container-high border border-primary/40 text-[14px] text-on-surface shadow-xl whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
