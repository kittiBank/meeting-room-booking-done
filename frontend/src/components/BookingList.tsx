import type { Booking, Room } from '../api/types';
import { useBookings } from '../hooks/queries';
import { bangkokDateOf, formatBangkokTime } from '../lib/date';
import { minutesIntoDay } from '../lib/date-ui';
import { getErrorMessage } from '../lib/error-messages';
import { DayTimeline } from './DayTimeline';
import { Button } from './ui/Button';
import { cn } from './ui/cn';
import { CalendarBlank } from './ui/icons';

interface BookingListProps {
  date: string;
  roomId?: number;
  rooms: Room[];
  onCancel: (booking: Booking) => void;
  /** Current instant; enables the "now" marker and dims past bookings. */
  now?: Date;
}

export function BookingList({
  date,
  roomId,
  rooms,
  onCancel,
  now,
}: BookingListProps) {
  const { data, isPending, isError, error, refetch, isFetching } = useBookings({
    date,
    roomId,
  });

  if (isPending) return <ListSkeleton />;

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-red-200 bg-red-50/50 px-6 py-10 text-center"
      >
        <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
        <Button size="sm" onClick={() => void refetch()}>
          ลองใหม่
        </Button>
      </div>
    );
  }

  const visibleRooms =
    roomId === undefined ? rooms : rooms.filter((r) => r.id === roomId);
  const roomName = (id: number) =>
    rooms.find((r) => r.id === id)?.name ?? `ห้อง #${id}`;
  const isToday = now !== undefined && bangkokDateOf(now) === date;
  const isPast = (b: Booking) =>
    now !== undefined && new Date(b.endTime).getTime() <= now.getTime();

  return (
    <div className="flex flex-col gap-6">
      <DayTimeline
        date={date}
        rooms={visibleRooms}
        bookings={data}
        nowMinutes={
          isToday && now ? minutesIntoDay(now.toISOString(), date) : undefined
        }
      />

      {data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-stone-300 px-6 py-10 text-center">
          <CalendarBlank className="size-5 text-stone-400" />
          <p className="text-sm font-medium text-stone-700">ไม่มีการจองในวันนี้</p>
          <p className="text-[13px] text-stone-500">
            ทุกห้องว่างตลอดวัน — จองได้จากแบบฟอร์มด้านซ้าย
          </p>
        </div>
      ) : (
        <div className="-mx-1 overflow-x-auto px-1">
          <table
            aria-busy={isFetching}
            className={cn(
              'w-full border-separate border-spacing-0 text-sm transition-opacity',
              isFetching && 'opacity-60',
            )}
          >
            <thead>
              <tr className="text-left text-xs text-stone-500">
                <th
                  scope="col"
                  className="border-b border-stone-200 pr-4 pb-2 font-medium"
                >
                  เวลา
                </th>
                <th
                  scope="col"
                  className="border-b border-stone-200 pr-4 pb-2 font-medium"
                >
                  ห้อง
                </th>
                <th
                  scope="col"
                  className="border-b border-stone-200 pr-4 pb-2 font-medium"
                >
                  ผู้จอง
                </th>
                <th scope="col" className="border-b border-stone-200 pb-2">
                  <span className="sr-only">การทำงาน</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((booking) => (
                <tr
                  key={booking.id}
                  className={cn(
                    'group transition-colors hover:bg-stone-50',
                    isPast(booking) && 'text-stone-400',
                  )}
                >
                  <td className="border-b border-stone-100 py-3 pr-4 font-mono text-[13px] font-medium whitespace-nowrap tabular-nums">
                    {formatRange(booking, date)}
                  </td>
                  <td className="border-b border-stone-100 py-3 pr-4 whitespace-nowrap">
                    {roomName(booking.roomId)}
                  </td>
                  <td className="border-b border-stone-100 py-3 pr-4 font-medium [overflow-wrap:anywhere]">
                    {booking.bookerName}
                  </td>
                  <td className="border-b border-stone-100 py-2 text-right">
                    <Button
                      size="sm"
                      variant="ghost-danger"
                      aria-label={`ยกเลิกการจองของ ${booking.bookerName}`}
                      onClick={() => onCancel(booking)}
                    >
                      ยกเลิก
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">กำลังโหลดรายการจอง…</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} aria-hidden="true" className="flex items-center gap-3">
          <div className="h-4 w-24 animate-pulse rounded bg-stone-200/70" />
          <div className="h-7 flex-1 animate-pulse rounded-md bg-stone-200/50" />
        </div>
      ))}
    </div>
  );
}

/** "09:00 – 10:00"; prefixes the date when a side falls on another day. */
function formatRange(booking: Booking, date: string): string {
  const part = (iso: string) => {
    const day = bangkokDateOf(iso);
    const time = formatBangkokTime(iso);
    if (day === date) return time;
    const [, month, dd] = day.split('-');
    return `${Number(dd)}/${Number(month)} ${time}`;
  };
  return `${part(booking.startTime)} – ${part(booking.endTime)}`;
}
