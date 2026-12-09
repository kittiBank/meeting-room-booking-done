import { useState } from 'react';
import type { Booking, CreatedBooking } from './api/types';
import { BookingFilters } from './components/BookingFilters';
import { BookingForm } from './components/BookingForm';
import { BookingList } from './components/BookingList';
import { CancelCodeNotice } from './components/CancelCodeNotice';
import { CancelDialog } from './components/CancelDialog';
import { Alert } from './components/ui/Alert';
import { Button } from './components/ui/Button';
import { useRooms } from './hooks/queries';
import { useNow } from './hooks/use-now';
import { formatBangkokTime, formatThaiDate, todayInBangkok } from './lib/date';
import { formatThaiWeekday } from './lib/date-ui';
import { getErrorMessage } from './lib/error-messages';

interface AppProps {
  /** Shows a "mock data" badge + demo cancel code hint */
  mockHint?: string;
}

export function App({ mockHint }: AppProps) {
  const [date, setDate] = useState(() => todayInBangkok());
  const [roomFilter, setRoomFilter] = useState<number | undefined>();
  const [created, setCreated] = useState<CreatedBooking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const rooms = useRooms();
  const now = useNow();
  const today = todayInBangkok(now);

  const roomName = (id: number) =>
    rooms.data?.find((r) => r.id === id)?.name ?? `ห้อง #${id}`;

  const handleCreated = (booking: CreatedBooking, bookingDate: string) => {
    setCreated(booking);
    setStatusMessage(null);
    setDate(bookingDate); // show the day just booked
  };

  const handleCancelled = () => {
    setCancelTarget(null);
    setStatusMessage('ยกเลิกการจองเรียบร้อยแล้ว');
  };

  return (
    <div className="min-h-dvh">
      <header className="border-b border-stone-200/80 bg-paper/80 backdrop-blur supports-[backdrop-filter]:sticky supports-[backdrop-filter]:top-0 supports-[backdrop-filter]:z-10">
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
          <img src="/favicon.svg" alt="" className="size-6" />
          <h1 className="text-[15px] font-semibold tracking-tight">
            จองห้องประชุม
          </h1>
          {mockHint && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-0.5 text-xs text-amber-800">
              <span className="size-1.5 rounded-full bg-amber-500" />
              <span>
                <span className="font-medium">Mock data</span>
                <span className="hidden sm:inline"> · {mockHint}</span>
              </span>
            </span>
          )}
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {rooms.isPending && (
          <p role="status" className="py-20 text-center text-sm text-stone-500">
            กำลังโหลดห้องประชุม…
          </p>
        )}

        {rooms.isError && (
          <div
            role="alert"
            className="mx-auto flex max-w-sm flex-col items-center gap-3 py-20 text-center"
          >
            <p className="text-sm text-red-700">
              {getErrorMessage(rooms.error)}
            </p>
            <Button size="sm" onClick={() => void rooms.refetch()}>
              ลองใหม่
            </Button>
          </div>
        )}

        {rooms.data && (
          <main className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
            <section
              aria-labelledby="form-title"
              className="flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 lg:sticky lg:top-20"
            >
              <div>
                <h2 id="form-title" className="text-base font-semibold">
                  จองห้อง
                </h2>
                <p className="mt-0.5 text-[13px] text-stone-500">
                  ไม่ต้องล็อกอิน — เก็บรหัสยกเลิกไว้หลังจองสำเร็จ
                </p>
              </div>
              {created && (
                <CancelCodeNotice
                  cancelCode={created.cancelCode}
                  summary={`${roomName(created.roomId)} · ${created.bookerName} · ${formatBangkokTime(created.startTime)} – ${formatBangkokTime(created.endTime)}`}
                  onDismiss={() => setCreated(null)}
                />
              )}
              <BookingForm
                rooms={rooms.data}
                defaultDate={date}
                onCreated={handleCreated}
              />
            </section>

            <section
              aria-labelledby="list-title"
              className="flex min-w-0 flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div>
                  <h2
                    id="list-title"
                    className="text-[13px] font-medium text-stone-500"
                  >
                    รายการจอง
                  </h2>
                  <p className="mt-0.5 text-xl font-semibold tracking-tight">
                    {formatThaiWeekday(date)}{' '}
                    <span className="text-stone-400">
                      {formatThaiDate(date)}
                    </span>
                  </p>
                </div>
                {date === today && (
                  <span className="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-700 ring-1 ring-accent-100 ring-inset">
                    วันนี้
                  </span>
                )}
              </div>
              <BookingFilters
                date={date}
                today={today}
                roomId={roomFilter}
                rooms={rooms.data}
                onDateChange={setDate}
                onRoomChange={setRoomFilter}
              />
              {statusMessage && <Alert tone="success">{statusMessage}</Alert>}
              <BookingList
                date={date}
                roomId={roomFilter}
                rooms={rooms.data}
                now={now}
                onCancel={(booking) => {
                  setStatusMessage(null);
                  setCancelTarget(booking);
                }}
              />
            </section>
          </main>
        )}
      </div>

      {cancelTarget && (
        <CancelDialog
          booking={cancelTarget}
          roomName={roomName(cancelTarget.roomId)}
          onClose={() => setCancelTarget(null)}
          onCancelled={handleCancelled}
        />
      )}
    </div>
  );
}
