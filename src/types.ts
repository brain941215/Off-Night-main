export type NavTab = 'tonight' | 'ritual' | 'focus' | 'insights';

export type ReminderStyle = '柔和風鈴' | '輕柔震動';

export type SoundscapeId = 'rain' | 'piano' | 'campfire' | 'silent';

export type RitualIconKey =
  | 'book'
  | 'sparkles'
  | 'music'
  | 'pen'
  | 'tea'
  | 'bath'
  | 'stretch'
  | 'flame'
  | 'heart'
  | 'moon';

export type RitualActivityKind = string;

export interface RitualItem {
  id: string;
  kind: RitualActivityKind;
  subtitle: string;
  minutes: number;
  iconKey?: RitualIconKey;
  isCustom?: boolean;
}

export interface CustomRitualTemplate {
  id: string;
  kind: string;
  subtitle: string;
  minutes: number;
  iconKey: RitualIconKey;
}

export interface FocusSettings {
  leadMinutes: 15 | 30 | 60;
  filterSocial: boolean;
  emergencyOnly: boolean;
  eyeCareEnabled: boolean;
  colorTempKelvin: number; // 2700 to 4500
}

export interface DailySleepLog {
  id: string;
  day: string; // '週一' ... '週日'
  bedtimeMins: number; // minutes from midnight (e.g. 23*60+15 = 1395)
  waketimeMins: number; // minutes from midnight (e.g. 7*60+15 = 435)
  windDownMinutes: number;
  ritualCompleted: boolean;
}

export interface AppState {
  bedtimeMinutes: number;
  waketimeMinutes: number;
  reminderEnabled: boolean;
  reminderStyle: ReminderStyle;
  ritualList: RitualItem[];
  customModules: CustomRitualTemplate[];
  soundscape: SoundscapeId;
  focus: FocusSettings;
  weeklyLogs: DailySleepLog[];
  activeLogDayIndex: number; // 0..6
  sleepTipIndex: number;
}

export interface SoundscapeOption {
  id: SoundscapeId;
  label: string;
  description: string;
}

export interface RitualModuleMeta {
  kind: RitualActivityKind;
  defaultSubtitle: string;
  defaultMinutes: number;
  iconKey: RitualIconKey;
}
