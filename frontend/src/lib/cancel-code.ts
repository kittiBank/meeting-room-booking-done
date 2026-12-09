/**
 * Cancel codes look like "K7Q2-M9XA": 8 letters/digits in two groups of 4.
 * BE compares case-insensitively but keeps the hyphen, so we always send
 * the hyphenated form. Only the shape is checked here — the BE decides
 * whether the code is right (403 otherwise).
 */
export const CANCEL_CODE_LENGTH = 8;
const GROUP = CANCEL_CODE_LENGTH / 2;
const COMPLETE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;

/** Raw typed/pasted text → "K7Q2-M9XA" (partial while typing). */
export function formatCancelCodeInput(raw: string): string {
  const chars = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CANCEL_CODE_LENGTH);
  return chars.length > GROUP
    ? `${chars.slice(0, GROUP)}-${chars.slice(GROUP)}`
    : chars;
}

export function cancelCodeCharCount(code: string): number {
  return code.replace(/-/g, '').length;
}

export function isCompleteCancelCode(code: string): boolean {
  return COMPLETE.test(code);
}
