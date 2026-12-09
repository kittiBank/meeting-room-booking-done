import { describe, expect, it } from 'vitest';
import {
  CANCEL_CODE_LENGTH,
  cancelCodeCharCount,
  formatCancelCodeInput,
  isCompleteCancelCode,
} from './cancel-code';

describe('cancel code input', () => {
  it('uppercases, drops non-alphanumerics and inserts the hyphen after 4', () => {
    expect(formatCancelCodeInput('k7q2')).toBe('K7Q2');
    expect(formatCancelCodeInput('k7q2m')).toBe('K7Q2-M');
    expect(formatCancelCodeInput(' k7q2-m9xa ')).toBe('K7Q2-M9XA');
    expect(formatCancelCodeInput('k7 q2_m9.xa')).toBe('K7Q2-M9XA');
    expect(formatCancelCodeInput('รหัส K7Q2')).toBe('K7Q2');
  });

  it('caps at 8 characters', () => {
    expect(formatCancelCodeInput('K7Q2M9XAZZZ')).toBe('K7Q2-M9XA');
    expect(CANCEL_CODE_LENGTH).toBe(8);
  });

  it('backspacing over the hyphen leaves the first group', () => {
    expect(formatCancelCodeInput('K7Q2-')).toBe('K7Q2');
  });

  it('counts characters without the hyphen', () => {
    expect(cancelCodeCharCount('')).toBe(0);
    expect(cancelCodeCharCount('K7Q2-M9')).toBe(6);
  });

  it('isCompleteCancelCode needs exactly XXXX-XXXX', () => {
    expect(isCompleteCancelCode('K7Q2-M9XA')).toBe(true);
    expect(isCompleteCancelCode('DEMO-1234')).toBe(true);
    expect(isCompleteCancelCode('K7Q2-M9X')).toBe(false);
    expect(isCompleteCancelCode('K7Q2M9XA')).toBe(false);
    expect(isCompleteCancelCode('')).toBe(false);
  });
});
