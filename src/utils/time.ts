const DAY_MINUTES = 1440;

export function normalizeMinutes(mins: number): number {
  return ((Math.round(mins) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

export function formatClock(totalMins: number): string {
  const m = normalizeMinutes(totalMins);
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function calculateSleepMinutes(bedtimeMins: number, waketimeMins: number): number {
  const bed = normalizeMinutes(bedtimeMins);
  const wake = normalizeMinutes(waketimeMins);
  let diff = (wake - bed + DAY_MINUTES) % DAY_MINUTES;
  if (diff < 120) diff += 720;
  return diff;
}

export function formatHoursAndMinutes(totalMins: number): string {
  const rounded = Math.max(0, Math.round(totalMins));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return `${h} 小時 ${m} 分`;
}

export function formatSleepWindowLabel(bedtimeMins: number, waketimeMins: number): string {
  return `${formatClock(bedtimeMins)} – ${formatClock(waketimeMins)}`;
}

export function getMinutesUntilBedtime(bedtimeMins: number, nowDate: Date = new Date()): number {
  const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  const diff = (normalizeMinutes(bedtimeMins) - nowMins + DAY_MINUTES) % DAY_MINUTES;
  return diff;
}

export function formatCountdownPhrase(diffMins: number): { value: string; unitLabel: string; isBedtimeSoon: boolean } {
  if (diffMins === 0) {
    return { value: '現在', unitLabel: '正是適合就寢的時間', isBedtimeSoon: true };
  }
  if (diffMins <= 60) {
    return { value: String(diffMins), unitLabel: '分鐘', isBedtimeSoon: diffMins <= 15 };
  }
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return {
    value: m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分`,
    unitLabel: '',
    isBedtimeSoon: false,
  };
}

export function formatTraditionalDateLabel(date: Date = new Date()): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return `${month}月${day}日 ${weekdays[date.getDay()]}`;
}

export function getSleepQualityLabel(sleepMinutes: number): string {
  if (sleepMinutes >= 420 && sleepMinutes <= 540) return '理想睡眠區間';
  if (sleepMinutes < 420) return '建議多保留一點休息';
  return '充足長眠區間';
}

export function getColorTempDescriptor(kelvin: number): string {
  if (kelvin <= 3000) return '極暖琥珀';
  if (kelvin <= 3700) return '暖夜光';
  return '柔和微光';
}

/**
 * Convert a 12-hour clock position (0 = top, 12h = full 360°) to minutes since midnight.
 * Keeps bedtime naturally in the evening/night band and waketime in the morning band.
 */
export function angleToDialMinutes(angleDeg: number, currentMins: number): number {
  const normalized = ((angleDeg % 360) + 360) % 360;
  const twelveHourMins = Math.round(((normalized / 360) * 720) / 15) * 15;
  const baseHalf = normalizeMinutes(currentMins) >= 720 ? 720 : 0;
  return normalizeMinutes(baseHalf + (twelveHourMins % 720));
}

export function minutesToDialAngle(mins: number): number {
  const mod12 = normalizeMinutes(mins) % 720;
  return (mod12 / 720) * 360;
}

export function getBarRelativeBedtimeOffset(bedtimeMins: number): number {
  // Map evening bedtime from 21:30 (1290) through 01:30 (1530) onto a calm visual scale
  const norm = normalizeMinutes(bedtimeMins);
  const shifted = norm < 720 ? norm + DAY_MINUTES : norm; // e.g., 00:30 -> 1470
  return shifted;
}

export function getTodayWeekdayIndex(date: Date = new Date()): number {
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const jsDay = date.getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}
