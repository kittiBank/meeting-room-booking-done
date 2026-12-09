import { bangkokDayRange } from './date';

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTES_PER_DAY = 24 * 60;

/** YYYY-MM-DD ± n days (pure calendar math, timezone-independent). */
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00.000Z`);
  return new Date(d.getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

/** "HH:mm" + minutes → "HH:mm", or null if empty / past the same day. */
export function addMinutesToTime(time: string, minutes: number): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const total = Number(match[1]) * 60 + Number(match[2]) + minutes;
  if (total >= MINUTES_PER_DAY) return null;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Minutes since Bangkok midnight of `date`, clamped to [0, 1440]. */
export function minutesIntoDay(iso: string, date: string): number {
  const dayStart = new Date(bangkokDayRange(date).start).getTime();
  const minutes = (new Date(iso).getTime() - dayStart) / 60000;
  return Math.min(MINUTES_PER_DAY, Math.max(0, minutes));
}

const weekdayFormatter = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  weekday: 'long',
});

/** YYYY-MM-DD → "วันพุธ" */
export function formatThaiWeekday(date: string): string {
  return weekdayFormatter.format(new Date(`${date}T12:00:00+07:00`));
}
