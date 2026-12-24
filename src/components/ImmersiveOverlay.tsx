import { useEffect, useRef, useState } from 'react';
import { Moon, Pause, Play, SkipForward, Sunrise, Volume2, VolumeX } from 'lucide-react';
import { RitualItem, SoundscapeId } from '../types';
import { SOUNDSCAPE_OPTIONS } from '../data/defaults';
import { formatClock, formatTimerSeconds } from '../utils/time';
import { soundEngine } from '../utils/audio';

interface ImmersiveOverlayProps {
  open: boolean;
  ritualList: RitualItem[];
  soundscape: SoundscapeId;
  bedtimeMinutes: number;
  onClose: () => void;
  onWakeUpLog: (windDownMinutes: number, sleepStartMins: number, wakeMins: number) => void;
}

export function ImmersiveOverlay({
  open,
  ritualList,
  soundscape,
  bedtimeMinutes,
  onClose,
  onWakeUpLog,
}: ImmersiveOverlayProps) {
  const [phase, setPhase] = useState<'ritual' | 'sleeping'>('ritual');
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState((ritualList[0]?.minutes ?? 15) * 60);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(soundscape === 'silent');
  const [sleepStartMins, setSleepStartMins] = useState(bedtimeMinutes);

  const prevOpenRef = useRef(false);

  // Reset state cleanly whenever the overlay opens
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setPhase('ritual');
      setStepIdx(0);
      setSecondsLeft((ritualList[0]?.minutes ?? 15) * 60);
      setPaused(false);
      setMuted(soundscape === 'silent');
      setSleepStartMins(bedtimeMinutes);
      if (soundscape !== 'silent') {
        soundEngine.start(soundscape, 0.22);
      }
    }
    if (!open && prevOpenRef.current) {
      soundEngine.stop();
    }
    prevOpenRef.current = open;
  }, [open, ritualList, soundscape, bedtimeMinutes]);

  // Countdown tick during ritual phase
  useEffect(() => {
    if (!open || phase !== 'ritual' || paused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playWindChime();
          if (stepIdx < ritualList.length - 1) {
            const nextIdx = stepIdx + 1;
            setStepIdx(nextIdx);
            return (ritualList[nextIdx]?.minutes ?? 10) * 60;
          } else {
            const now = new Date();
            setSleepStartMins(now.getHours() * 60 + now.getMinutes());
            setPhase('sleeping');
            soundEngine.stop();
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, phase, paused, stepIdx, ritualList]);

  if (!open) return null;

  const activeStep = ritualList[stepIdx] ?? ritualList[0];
  const totalWindDown = ritualList.reduce((sum, item) => sum + item.minutes, 0);
  const soundscapeLabel =
    SOUNDSCAPE_OPTIONS.find((s) => s.id === soundscape)?.label ?? '雨聲白噪音';

  const handleToggleMute = () => {
    if (soundscape === 'silent') return;
    if (muted) {
      soundEngine.start(soundscape, 0.22);
      setMuted(false);
    } else {
      soundEngine.stop();
      setMuted(true);
    }
  };

  const handleNextStep = () => {
    if (stepIdx < ritualList.length - 1) {
      soundEngine.playWindChime();
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      setSecondsLeft((ritualList[nextIdx]?.minutes ?? 10) * 60);
    } else {
      soundEngine.playWindChime();
      setSleepStartMins(bedtimeMinutes);
      setPhase('sleeping');
      soundEngine.stop();
    }
  };

  const handleEnd = () => {
    soundEngine.stop();
    onClose();
  };

  const handleWakeUp = () => {
    const now = new Date();
    const actualWakeMins = now.getHours() * 60 + now.getMinutes();
    soundEngine.stop();
    onWakeUpLog(totalWindDown, sleepStartMins, actualWakeMins);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={phase === 'ritual' ? '睡前儀式執行中' : '睡眠模式'}
      className={`fixed inset-0 z-40 flex flex-col justify-between p-6 sm:p-10 transition-colors duration-500 ${
        phase === 'sleeping'
          ? 'bg-gradient-to-b from-[#04070E] to-[#070C18]'
          : 'bg-overlay-dark'
      }`}
    >
      {phase === 'ritual' ? (
        <div className="w-full max-w-lg mx-auto h-full flex flex-col justify-between py-2">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] font-medium text-primary tabular-nums">
              步驟 {stepIdx + 1}/{ritualList.length} · {activeStep?.kind}
            </span>
            <button
              type="button"
              onClick={handleEnd}
              className="min-h-[40px] px-4 py-2 rounded-full bg-surface-container border border-outline text-[13px] font-medium text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              結束儀式
            </button>
          </div>

          {/* Center Breathing Timer */}
          <div className="flex flex-col items-center text-center gap-6 my-auto">
            <button
              type="button"
              onClick={handleToggleMute}
              disabled={soundscape === 'silent'}
              className="min-h-[38px] px-4 py-1.5 rounded-full bg-surface-container-low border border-outline text-[13px] text-on-surface-variant hover:text-on-surface inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {muted || soundscape === 'silent' ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-primary" aria-hidden="true" />
              )}
              <span>背景聲景：{soundscapeLabel}{muted && soundscape !== 'silent' ? '（已靜音）' : ''}</span>
            </button>

            <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
              <div
                className={`absolute -inset-3 rounded-full bg-primary/30 blur-3xl pointer-events-none ${
                  paused ? 'opacity-20' : 'animate-breathe'
                }`}
              />
              <div className="relative w-full h-full rounded-full bg-surface border border-surface-container flex flex-col items-center justify-center gap-2">
                <span className="font-mono text-[48px] sm:text-[54px] font-semibold text-on-surface tabular-nums tracking-tight leading-none">
                  {formatTimerSeconds(secondsLeft)}
                </span>
                <span className="text-[14px] text-primary">
                  {paused ? '已暫停' : '專注緩衝中'}
                </span>
                <span className="text-[12px] text-on-surface-variant">
                  {activeStep?.subtitle}
                </span>
              </div>
            </div>

            <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-xs">
              時間到將自動銜接下一項活動，無須緊盯螢幕
            </p>
          </div>

          {/* Bottom Controls */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="min-h-[52px] px-4 rounded-2xl bg-surface-container-high border border-outline text-on-surface text-[15px] font-medium hover:border-outline-variant inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>繼續</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span>暫停</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="min-h-[52px] px-4 rounded-2xl bg-primary hover:bg-primary-hover text-on-primary text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" aria-hidden="true" />
              <span>{stepIdx < ritualList.length - 1 ? '下一項' : '進入睡眠'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-lg mx-auto h-full flex flex-col justify-between py-2">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] font-medium text-primary inline-flex items-center gap-1.5">
              <Moon className="w-4 h-4" aria-hidden="true" />
              <span>睡眠中</span>
            </span>
            <span className="text-[13px] font-mono text-on-surface-variant tabular-nums">
              入睡時間：{formatClock(sleepStartMins)}
            </span>
          </div>

          {/* Center Sleep Rest Halo */}
          <div className="flex flex-col items-center text-center gap-6 my-auto">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              <div className="absolute -inset-4 rounded-full bg-primary/20 blur-3xl animate-breathe pointer-events-none" />
              <div className="relative w-full h-full rounded-full bg-[#060B15] border border-surface-container-low flex flex-col items-center justify-center gap-3 px-6">
                <Moon className="w-10 h-10 text-primary" strokeWidth={1.6} aria-hidden="true" />
                <span className="text-[20px] font-semibold text-on-surface leading-snug">
                  晚安 · 已進入睡眠時間
                </span>
                <span className="text-[14px] font-mono text-primary tabular-nums">
                  入睡時間：{formatClock(sleepStartMins)}
                </span>
              </div>
            </div>

            <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-xs">
              安心休息，醒來時點擊下方按鈕紀錄本次睡眠
            </p>
          </div>

          {/* Wake Up CTA */}
          <button
            type="button"
            onClick={handleWakeUp}
            className="w-full min-h-[54px] px-6 rounded-[18px] bg-primary hover:bg-primary-hover text-on-primary text-[16px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Sunrise className="w-5 h-5" aria-hidden="true" />
            <span>我起床了</span>
          </button>
        </div>
      )}
    </div>
  );
}
