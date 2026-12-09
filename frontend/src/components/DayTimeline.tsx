import { useEffect, useRef } from 'react';
import type { Booking, Room } from '../api/types';
import { formatBangkokTime } from '../lib/date';
import { minutesIntoDay } from '../lib/date-ui';
import { cn } from './ui/cn';

interface DayTimelineProps {
  date: string;
  rooms: Room[];
  bookings: Booking[];
  /** Minutes since midnight to draw a "now" marker, if the date is today. */
  nowMinutes?: number;
}

const DAY_MINUTES = 24 * 60;
const HOURS = Array.from({ length: 25 }, (_, h) => h); // 00 … 24
/** When the strip has to scroll (narrow screens), start the view here. */
const SCROLL_TO_HOUR = 7;

const pct = (minutes: number) => `${(minutes / DAY_MINUTES) * 100}%`;

/**
 * Whole-day overview (00:00–24:00): one lane per room, booked blocks on an
 * hour axis. Decorative (aria-hidden) — the table carries the same data.
 */
export function DayTimeline({
  date,
  rooms,
  bookings,
  nowMinutes,
}: DayTimelineProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  // on narrow screens, open the strip at working hours instead of midnight —
  // once per date, not on every "now" tick
  const scrolledDateRef = useRef<string | null>(null);
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || scrolledDateRef.current === date) return;
    scrolledDateRef.current = date;
    if (el.scrollWidth <= el.clientWidth) return;
    const hour =
      nowMinutes !== undefined
        ? Math.max(0, nowMinutes / 60 - 2)
        : SCROLL_TO_HOUR;
    el.scrollLeft = (el.scrollWidth * hour) / 24;
  }, [date, nowMinutes]);

  const spans = bookings
    .map((booking) => ({
      booking,
      start: minutesIntoDay(booking.startTime, date),
      end: minutesIntoDay(booking.endTime, date),
    }))
    .filter((s) => s.end > s.start);

  return (
    <div aria-hidden="true" ref={scrollerRef} className="overflow-x-auto">
      <div className="flex min-w-[720px] pr-2.5">
        {/* room labels */}
        <div className="sticky left-0 z-10 w-24 shrink-0 bg-white pt-5 sm:w-28">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="flex h-10 items-center truncate pr-3 text-[13px] text-stone-600"
            >
              {room.name}
            </div>
          ))}
        </div>

        {/* axis + lanes share one positioning context */}
        <div className="relative ml-2.5 flex-1">
          <div className="relative h-5">
            {HOURS.map((h) => (
              <span
                key={h}
                data-testid="hour-label"
                className={cn(
                  'absolute -translate-x-1/2 font-mono text-[11px] tabular-nums',
                  h % 6 === 0 ? 'text-stone-500' : 'text-stone-400',
                )}
                style={{ left: pct(h * 60) }}
              >
                {String(h).padStart(2, '0')}
              </span>
            ))}
          </div>

          <div className="relative">
            {rooms.map((room) => (
              <div key={room.id} className="flex h-10 items-center">
                <div className="relative h-7 w-full rounded-md bg-stone-100">
                  {HOURS.slice(1, -1).map((h) => (
                    <div
                      key={h}
                      className={cn(
                        'absolute inset-y-0 w-px',
                        h % 6 === 0 ? 'bg-stone-300/70' : 'bg-white',
                      )}
                      style={{ left: pct(h * 60) }}
                    />
                  ))}
                  {spans
                    .filter((s) => s.booking.roomId === room.id)
                    .map(({ booking, start, end }) => (
                      <div
                        key={booking.id}
                        data-testid="booking-block"
                        title={`${booking.bookerName} · ${formatBangkokTime(booking.startTime)}–${formatBangkokTime(booking.endTime)}`}
                        className="absolute inset-y-0.5 flex items-center overflow-hidden rounded-[5px] border-l-[3px] border-accent-600 bg-accent-100 px-1.5 text-[12px] font-medium whitespace-nowrap text-accent-700"
                        style={{ left: pct(start), width: pct(end - start) }}
                      >
                        <span className="truncate">{booking.bookerName}</span>
                      </div>
                    ))}
                </div>
              </div>
            ))}

            {nowMinutes !== undefined && (
              <div
                data-testid="now-marker"
                className="pointer-events-none absolute -top-1 bottom-0 w-px bg-red-500"
                style={{ left: pct(nowMinutes) }}
              >
                <div className="absolute -top-0.5 -left-[3px] size-[7px] rounded-full bg-red-500" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
