import { AppState, RitualModuleMeta, SoundscapeOption } from '../types';

export const STORAGE_KEY = 'offnight_state_v1';

export const RITUAL_MODULES: RitualModuleMeta[] = [
  { kind: '閱讀', defaultSubtitle: '紙本書籍', defaultMinutes: 15, iconKey: 'book' },
  { kind: '冥想', defaultSubtitle: '腹式呼吸', defaultMinutes: 10, iconKey: 'sparkles' },
  { kind: '輕音樂', defaultSubtitle: '自然白噪音', defaultMinutes: 15, iconKey: 'music' },
  { kind: '自由書寫', defaultSubtitle: '放下今日思緒', defaultMinutes: 10, iconKey: 'pen' },
];

export const SOUNDSCAPE_OPTIONS: SoundscapeOption[] = [
  { id: 'rain', label: '雨聲白噪音', description: '細雨輕拍窗沿的平穩聲響' },
  { id: 'piano', label: '溫暖鋼琴', description: '緩慢低迴的夜間和弦' },
  { id: 'campfire', label: '營火微聲', description: '輕柔的木柴燃燒與暖風' },
  { id: 'silent', label: '無聲', description: '保留安靜純粹的休息空間' },
];

export const SLEEP_TIPS: { title: string; body: string }[] = [
  {
    title: '遠離電子藍光',
    body: '睡前一小時遠離電子藍光，改看紙本書籍或聆聽放鬆音樂，有助於自然分泌褪黑激素。',
  },
  {
    title: '保持臥室微涼',
    body: '將臥室溫度維持在 18°C 至 20°C 之間，微涼環境能協助核心體溫下降，更快進入深層睡眠。',
  },
  {
    title: '放下「必須睡著」的壓力',
    body: '若躺在床上超過 20 分鐘仍睡不著，不妨起身在昏黃燈光下翻閱幾頁書，等有睡意再回到床上。',
  },
  {
    title: '下午避免攝取咖啡因',
    body: '咖啡因的半衰期約為 5 至 7 小時，建議在睡前 8 小時前結束茶、咖啡或提神飲品的攝取。',
  },
  {
    title: '規律比完美更重要',
    body: '即使某晚晚睡，隔天仍盡量在相近的時間起床並接觸自然晨光，能溫柔地重新校準生理時鐘。',
  },
];

export const INITIAL_STATE: AppState = {
  bedtimeMinutes: 23 * 60 + 15, // 23:15
  waketimeMinutes: 7 * 60 + 15, // 07:15
  reminderEnabled: true,
  reminderStyle: '柔和風鈴',
  ritualList: [
    { id: 'ritual-1', kind: '閱讀', subtitle: '紙本書籍', minutes: 15, iconKey: 'book' },
    { id: 'ritual-2', kind: '冥想', subtitle: '腹式呼吸', minutes: 10, iconKey: 'sparkles' },
    { id: 'ritual-3', kind: '輕音樂', subtitle: '自然白噪音', minutes: 15, iconKey: 'music' },
  ],
  customModules: [],
  soundscape: 'rain',
  focus: {
    leadMinutes: 30,
    filterSocial: true,
    emergencyOnly: true,
    eyeCareEnabled: true,
    colorTempKelvin: 3100,
  },
  weeklyLogs: [
    { id: 'mon', day: '週一', bedtimeMins: 23 * 60 + 15, waketimeMins: 7 * 60 + 15, windDownMinutes: 40, ritualCompleted: true },
    { id: 'tue', day: '週二', bedtimeMins: 23 * 60 + 5, waketimeMins: 7 * 60 + 10, windDownMinutes: 45, ritualCompleted: true },
    { id: 'wed', day: '週三', bedtimeMins: 23 * 60 + 10, waketimeMins: 7 * 60 + 5, windDownMinutes: 40, ritualCompleted: true },
    { id: 'thu', day: '週四', bedtimeMins: 23 * 60 + 20, waketimeMins: 7 * 60 + 15, windDownMinutes: 35, ritualCompleted: true },
    { id: 'fri', day: '週五', bedtimeMins: 23 * 60 + 45, waketimeMins: 7 * 60 + 30, windDownMinutes: 25, ritualCompleted: false },
    { id: 'sat', day: '週六', bedtimeMins: 23 * 60 + 35, waketimeMins: 7 * 60 + 45, windDownMinutes: 30, ritualCompleted: true },
    { id: 'sun', day: '週日', bedtimeMins: 23 * 60 + 15, waketimeMins: 7 * 60 + 15, windDownMinutes: 40, ritualCompleted: true },
  ],
  activeLogDayIndex: 2, // 週三
  sleepTipIndex: 0,
};

export function loadSavedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      focus: {
        ...INITIAL_STATE.focus,
        ...(parsed.focus ?? {}),
      },
      ritualList:
        Array.isArray(parsed.ritualList) && parsed.ritualList.length > 0
          ? parsed.ritualList
          : INITIAL_STATE.ritualList,
      customModules: Array.isArray(parsed.customModules)
        ? parsed.customModules
        : INITIAL_STATE.customModules,
      weeklyLogs:
        Array.isArray(parsed.weeklyLogs) && parsed.weeklyLogs.length === 7
          ? parsed.weeklyLogs
          : INITIAL_STATE.weeklyLogs,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}
