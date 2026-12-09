import type { Room } from '../api/types';
import { shiftDate } from '../lib/date-ui';
import { Button } from './ui/Button';
import { ChevronLeft, ChevronRight } from './ui/icons';
import { selectClass } from './ui/styles';

interface BookingFiltersProps {
  date: string;
  today: string;
  roomId: number | undefined;
  rooms: Room[];
  onDateChange: (date: string) => void;
  onRoomChange: (roomId: number | undefined) => void;
}

export function BookingFilters({
  date,
  today,
  roomId,
  rooms,
  onDateChange,
  onRoomChange,
}: BookingFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center rounded-lg border border-stone-300 bg-white">
        <button
          type="button"
          onClick={() => onDateChange(shiftDate(date, -1))}
          className="grid h-[38px] w-9 cursor-pointer place-items-center rounded-l-lg text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-accent-600"
        >
          <ChevronLeft />
          <span className="sr-only">วันก่อนหน้า</span>
        </button>
        <label htmlFor="filter-date" className="sr-only">
          วันที่
        </label>
        <input
          id="filter-date"
          type="date"
          value={date}
          required
          onChange={(e) => {
            if (e.target.value) onDateChange(e.target.value);
          }}
          className="h-[38px] border-x border-stone-200 bg-transparent px-2.5 text-[15px] tabular-nums focus:outline-none focus-visible:ring-3 focus-visible:ring-accent-500/20"
        />
        <button
          type="button"
          onClick={() => onDateChange(shiftDate(date, 1))}
          className="grid h-[38px] w-9 cursor-pointer place-items-center rounded-r-lg text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-accent-600"
        >
          <ChevronRight />
          <span className="sr-only">วันถัดไป</span>
        </button>
      </div>

      <Button disabled={date === today} onClick={() => onDateChange(today)}>
        วันนี้
      </Button>

      <div className="ml-auto w-full sm:w-44">
        <label htmlFor="filter-room" className="sr-only">
          ห้อง
        </label>
        <select
          id="filter-room"
          value={roomId ?? ''}
          onChange={(e) =>
            onRoomChange(e.target.value ? Number(e.target.value) : undefined)
          }
          className={selectClass}
        >
          <option value="">ทุกห้อง</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
