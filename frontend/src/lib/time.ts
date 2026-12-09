/** Wall-clock "HH:mm" helpers (no dates, no time zones). */

const MINUTES_PER_DAY = 24 * 60;

export function toMinutes(time: string): number {
  const [hh, mm] = time.split(':').map(Number);
  return hh * 60 + mm;
}

export function fromMinutes(minutes: number): string {
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Typed text → "HH:mm", or null when it isn't a valid time.
 * Accepts "9", "14", "930", "0930", "9:30", "9.30", "09:30".
 */
export function normalizeTime(raw: string): string | null {
  const text = raw.trim();
  const match =
    /^(\d{1,2})[:.](\d{2})$/.exec(text) ??
    /^(\d{1,2})(\d{2})$/.exec(text) ??
    /^(\d{1,2})()$/.exec(text);
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2] || 0);
  if (hh > 23 || mm > 59) return null;
  return fromMinutes(hh * 60 + mm);
}

export const isValidTime = (time: string): boolean =>
  normalizeTime(time) === time;

/** Every slot of a day: ["00:00", "00:30", …] for step 30. */
export function timeSlots(stepMinutes: number): string[] {
  const slots: string[] = [];
  for (let m = 0; m < MINUTES_PER_DAY; m += stepMinutes) {
    slots.push(fromMinutes(m));
  }
  return slots;
}

/** 90 → "1 ชม. 30 นาที" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} นาที`;
  return m === 0 ? `${h} ชม.` : `${h} ชม. ${m} นาที`;
}
