import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  fromMinutes,
  normalizeTime,
  timeSlots,
  toMinutes,
} from './time';

describe('time helpers', () => {
  it('normalizeTime accepts common typed forms', () => {
    expect(normalizeTime('09:30')).toBe('09:30');
    expect(normalizeTime('9:30')).toBe('09:30');
    expect(normalizeTime('9.30')).toBe('09:30');
    expect(normalizeTime('930')).toBe('09:30');
    expect(normalizeTime('0930')).toBe('09:30');
    expect(normalizeTime('14')).toBe('14:00');
    expect(normalizeTime('9')).toBe('09:00');
    expect(normalizeTime(' 23:59 ')).toBe('23:59');
  });

  it('normalizeTime rejects invalid input', () => {
    expect(normalizeTime('')).toBeNull();
    expect(normalizeTime('24:00')).toBeNull();
    expect(normalizeTime('12:60')).toBeNull();
    expect(normalizeTime('abc')).toBeNull();
    expect(normalizeTime('12345')).toBeNull();
  });

  it('converts between HH:mm and minutes', () => {
    expect(toMinutes('09:30')).toBe(570);
    expect(fromMinutes(570)).toBe('09:30');
    expect(fromMinutes(0)).toBe('00:00');
  });

  it('timeSlots(10) gives every 10 minutes', () => {
    const slots = timeSlots(10);
    expect(slots).toHaveLength(144);
    expect(slots.slice(61, 64)).toEqual(['10:10', '10:20', '10:30']);
    expect(slots.at(-1)).toBe('23:50');
  });

  it('timeSlots lists a whole day at the given step', () => {
    const slots = timeSlots(30);
    expect(slots).toHaveLength(48);
    expect(slots[0]).toBe('00:00');
    expect(slots[19]).toBe('09:30');
    expect(slots.at(-1)).toBe('23:30');
  });

  it('formatDuration speaks Thai', () => {
    expect(formatDuration(30)).toBe('30 นาที');
    expect(formatDuration(60)).toBe('1 ชม.');
    expect(formatDuration(90)).toBe('1 ชม. 30 นาที');
    expect(formatDuration(120)).toBe('2 ชม.');
  });
});
