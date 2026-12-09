import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  formatDuration,
  fromMinutes,
  normalizeTime,
  toMinutes,
} from '../lib/time';
import { cn } from './ui/cn';
import { Clock } from './ui/icons';
import { controlClass } from './ui/styles';

const MINUTE_STEP = 10;
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTES = Array.from(
  { length: 60 / MINUTE_STEP },
  (_, i) => i * MINUTE_STEP,
);
const LAST_SLOT = 24 * 60 - MINUTE_STEP;
/** Hour scrolled into view when nothing is selected yet. */
const DEFAULT_HOUR = 8;

const pad = (n: number) => String(n).padStart(2, '0');
const timeOf = (h: number, m: number) => `${pad(h)}:${pad(m)}`;

export interface TimePickerProps {
  id: string;
  /** Raw text — "HH:mm" once committed, may be partial while typing. */
  value: string;
  onChange: (value: string) => void;
  /** Only allow times strictly after this one (shows the duration). */
  after?: string;
  /** Marks a time as already booked (still selectable — BE decides). */
  isBusy?: (time: string) => boolean;
  /** Which edge the popover lines up with (use 'end' near a right edge). */
  align?: 'start' | 'end';
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/**
 * Text field + hour/minute columns (hours 00–23, minutes every 10).
 * Typing is still allowed: "930" → "09:30" on blur.
 */
export function TimePicker({
  id,
  value,
  onChange,
  after,
  isBusy,
  align = 'start',
  ...aria
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const hourListRef = useRef<HTMLUListElement>(null);
  const popoverId = `${id}-picker`;

  const current = normalizeTime(value);
  const selHour = current ? Number(current.slice(0, 2)) : null;
  const selMinute = current ? Number(current.slice(3)) : null;
  const minAllowed = after ? toMinutes(after) + 1 : 0;

  const isDisabled = (h: number, m: number) => h * 60 + m < minAllowed;
  const isHourDisabled = (h: number) => h * 60 + 60 - MINUTE_STEP < minAllowed;

  // bring the selected (or default) hour into view when the picker opens
  // (not on later picks — the user is already looking at the column)
  const wasOpenRef = useRef(false);
  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;
    const hour = selHour ?? Math.max(DEFAULT_HOUR, Math.ceil(minAllowed / 60));
    const el = hourListRef.current?.children[hour] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: 'center' });
  }, [open, selHour, minAllowed]);

  const pickHour = (h: number) => {
    let m = selMinute ?? 0;
    if (isDisabled(h, m)) {
      m = MINUTES.find((mm) => !isDisabled(h, mm)) ?? m;
    }
    onChange(timeOf(h, m));
  };

  const pickMinute = (m: number) => {
    const h = selHour ?? Math.max(DEFAULT_HOUR, Math.floor(minAllowed / 60));
    onChange(timeOf(h, m));
    setOpen(false);
  };

  /** ↑/↓ step by 10 minutes, snapping onto the 10-minute grid. */
  const step = (direction: 1 | -1) => {
    const base = current
      ? toMinutes(current)
      : DEFAULT_HOUR * 60 - direction * MINUTE_STEP;
    const snapped =
      direction === 1
        ? Math.floor(base / MINUTE_STEP) * MINUTE_STEP + MINUTE_STEP
        : Math.ceil(base / MINUTE_STEP) * MINUTE_STEP - MINUTE_STEP;
    const firstSlot = Math.ceil(minAllowed / MINUTE_STEP) * MINUTE_STEP;
    const next = Math.min(LAST_SLOT, Math.max(firstSlot, snapped));
    onChange(fromMinutes(next));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        setOpen(true);
        step(e.key === 'ArrowDown' ? 1 : -1);
        return;
      case 'Enter':
        if (open) {
          e.preventDefault(); // close first, submit on the next Enter
          setOpen(false);
        }
        return;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
        return;
    }
  };

  const duration =
    after && current && toMinutes(current) > toMinutes(after)
      ? formatDuration(toMinutes(current) - toMinutes(after))
      : null;

  const columnHour = selHour ?? DEFAULT_HOUR;
  const minuteCells = MINUTES.map((m) => {
    const disabled = isDisabled(columnHour, m);
    const busy = !disabled && (isBusy?.(timeOf(columnHour, m)) ?? false);
    return { m, disabled, busy };
  });
  const anyBusy = minuteCells.some((c) => c.busy);

  const cellClass = (selected: boolean, disabled: boolean) =>
    cn(
      'relative flex h-8 cursor-pointer items-center justify-center rounded-md font-mono text-sm tabular-nums transition-colors',
      selected
        ? 'bg-stone-900 text-white'
        : disabled
          ? 'cursor-not-allowed text-stone-300'
          : 'text-stone-700 hover:bg-stone-100',
    );

  return (
    <div className="relative">
      <input
        {...aria}
        id={id}
        type="text"
        role="combobox"
        inputMode="numeric"
        autoComplete="off"
        placeholder="--:--"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={popoverId}
        className={cn(controlClass, 'pr-9 tabular-nums')}
        value={value}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          // only while the user is in the field (not on autofill / scripted changes)
          if (document.activeElement === e.target) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setOpen(false);
          if (current && current !== value) onChange(current);
        }}
      />
      <Clock className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-stone-400" />

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="เลือกเวลา"
          onMouseDown={(e) => e.preventDefault()} // keep focus in the input
          className={cn(
            'absolute top-full z-30 mt-1 w-44 animate-fade rounded-lg border border-stone-200 bg-white p-1.5 shadow-lg shadow-stone-900/10',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <p className="px-1 pb-1 text-[11px] font-medium text-stone-400">
                ชม.
              </p>
              <ul
                ref={hourListRef}
                role="listbox"
                aria-label="ชั่วโมง"
                className="max-h-56 overflow-y-auto overscroll-contain"
              >
                {HOURS.map((h) => {
                  const disabled = isHourDisabled(h);
                  return (
                    <li
                      key={h}
                      role="option"
                      aria-selected={h === selHour}
                      aria-disabled={disabled || undefined}
                      onClick={() => !disabled && pickHour(h)}
                      className={cellClass(h === selHour, disabled)}
                    >
                      {pad(h)}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="border-l border-stone-100 pl-1.5">
              <p className="px-1 pb-1 text-[11px] font-medium text-stone-400">
                นาที
              </p>
              <ul role="listbox" aria-label="นาที">
                {minuteCells.map(({ m, disabled, busy }) => {
                  const selected = m === selMinute;
                  return (
                    <li
                      key={m}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={disabled || undefined}
                      onClick={() => !disabled && pickMinute(m)}
                      className={cellClass(selected, disabled)}
                    >
                      {pad(m)}
                      {busy && (
                        <>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute top-1.5 right-2 size-1.5 rounded-full',
                              selected ? 'bg-red-400' : 'bg-red-500',
                            )}
                          />
                          <span className="sr-only"> ไม่ว่าง</span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {(duration || anyBusy) && (
            <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-stone-100 px-1 pt-1.5 text-[11px] text-stone-500">
              {duration ? <span>ระยะเวลา {duration}</span> : <span />}
              {anyBusy && (
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1"
                >
                  <span className="size-1.5 rounded-full bg-red-500" />
                  ไม่ว่าง
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
