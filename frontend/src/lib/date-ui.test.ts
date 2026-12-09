import { describe, expect, it } from 'vitest';
import {
  addMinutesToTime,
  formatThaiWeekday,
  minutesIntoDay,
  shiftDate,
} from './date-ui';

describe('UI date helpers', () => {
  it('shiftDate moves a Bangkok calendar day across month/year bounds', () => {
    expect(shiftDate('2026-12-09', 1)).toBe('2026-12-10');
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('addMinutesToTime adds within the same day, null when it passes midnight', () => {
    expect(addMinutesToTime('09:30', 60)).toBe('10:30');
    expect(addMinutesToTime('09:45', 30)).toBe('10:15');
    expect(addMinutesToTime('23:00', 59)).toBe('23:59');
    expect(addMinutesToTime('23:30', 30)).toBeNull();
    expect(addMinutesToTime('', 30)).toBeNull();
  });

  it('minutesIntoDay gives Bangkok minutes from midnight, clamped to the day', () => {
    // 09:30 Bangkok = 02:30Z
    expect(minutesIntoDay('2026-12-09T02:30:00.000Z', '2026-12-09')).toBe(570);
    // previous day → 0, next day → 1440
    expect(minutesIntoDay('2026-12-08T10:00:00.000Z', '2026-12-09')).toBe(0);
    expect(minutesIntoDay('2026-12-09T20:00:00.000Z', '2026-12-09')).toBe(1440);
  });

  it('formatThaiWeekday names the Bangkok weekday in Thai', () => {
    expect(formatThaiWeekday('2026-12-09')).toBe('วันพุธ');
    expect(formatThaiWeekday('2026-12-13')).toBe('วันอาทิตย์');
  });
});
