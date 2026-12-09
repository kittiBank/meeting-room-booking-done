import { useState, type FormEvent } from 'react';
import { ApiError, ERROR_CODES } from '../api/api-error';
import type { CreatedBooking, Room } from '../api/types';
import { useBookings, useCreateBooking } from '../hooks/queries';
import { bangkokToUtcIso } from '../lib/date';
import { addMinutesToTime, minutesIntoDay } from '../lib/date-ui';
import { normalizeTime, toMinutes } from '../lib/time';
import { getErrorMessage } from '../lib/error-messages';
import {
  BOOKER_NAME_MAX,
  type BookingFormErrors,
  type BookingFormValues,
  validateBookingForm,
} from '../lib/validate-booking-form';
import { Field } from './Field';
import { TimePicker } from './TimePicker';
import { Alert } from './ui/Alert';
import { Button } from './ui/Button';
import { cn } from './ui/cn';
import { controlClass, selectClass } from './ui/styles';

const DURATIONS = [
  { minutes: 30, label: '30 นาที' },
  { minutes: 60, label: '1 ชม.' },
  { minutes: 90, label: '1.5 ชม.' },
  { minutes: 120, label: '2 ชม.' },
];

interface BookingFormProps {
  rooms: Room[];
  defaultDate: string;
  onCreated: (booking: CreatedBooking, date: string) => void;
}

const emptyValues = (date: string): BookingFormValues => ({
  roomId: '',
  bookerName: '',
  date,
  startTime: '',
  endTime: '',
});

const FORM_FIELDS = new Set<string>([
  'roomId',
  'bookerName',
  'date',
  'startTime',
  'endTime',
]);

export function BookingForm({
  rooms,
  defaultDate,
  onCreated,
}: BookingFormProps) {
  const [values, setValues] = useState<BookingFormValues>(() =>
    emptyValues(defaultDate),
  );
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const createBooking = useCreateBooking();

  // existing bookings of the chosen room/day → mark busy slots in the pickers
  const roomId = Number(values.roomId) || undefined;
  const sameRoom = useBookings(
    { date: values.date, roomId },
    { enabled: roomId !== undefined && Boolean(values.date) },
  );
  const busySpans = (roomId ? (sameRoom.data ?? []) : []).map((b) => ({
    start: minutesIntoDay(b.startTime, values.date),
    end: minutesIntoDay(b.endTime, values.date),
  }));
  const validStart = normalizeTime(values.startTime) ?? undefined;
  const isStartBusy = (t: string) => {
    const m = toMinutes(t);
    return busySpans.some((s) => m >= s.start && m < s.end);
  };
  const isEndBusy = (t: string) => {
    const end = toMinutes(t);
    const start = validStart ? toMinutes(validStart) : end - 1;
    return busySpans.some((s) => start < s.end && end > s.start);
  };

  const update = (field: keyof BookingFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validateBookingForm(values);
    setErrors(clientErrors);
    setFormError(null);
    if (Object.keys(clientErrors).length > 0) return;

    createBooking.mutate(
      {
        roomId: Number(values.roomId),
        bookerName: values.bookerName.trim(),
        startTime: bangkokToUtcIso(values.date, values.startTime),
        endTime: bangkokToUtcIso(values.date, values.endTime),
      },
      {
        onSuccess: (booking) => {
          onCreated(booking, values.date);
          setValues(emptyValues(values.date));
        },
        onError: (error) => {
          const fieldErrors = toFieldErrors(error);
          setErrors(fieldErrors);
          if (Object.keys(fieldErrors).length === 0) {
            setFormError(getErrorMessage(error));
          }
        },
      },
    );
  };

  const durationEnd = (minutes: number) =>
    addMinutesToTime(validStart ?? '', minutes);

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}

      <Field id="booking-room" label="ห้อง" error={errors.roomId}>
        {(a11y) => (
          <select
            {...a11y}
            className={selectClass}
            value={values.roomId}
            onChange={(e) => update('roomId', e.target.value)}
          >
            <option value="">เลือกห้อง</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
                {room.capacity ? ` · ${room.capacity} คน` : ''}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field id="booking-name" label="ชื่อผู้จอง" error={errors.bookerName}>
        {(a11y) => (
          <input
            {...a11y}
            className={controlClass}
            type="text"
            autoComplete="name"
            placeholder="เช่น สมชาย ใจดี"
            maxLength={BOOKER_NAME_MAX + 20}
            value={values.bookerName}
            onChange={(e) => update('bookerName', e.target.value)}
          />
        )}
      </Field>

      <Field id="booking-date" label="วันที่" error={errors.date}>
        {(a11y) => (
          <input
            {...a11y}
            className={cn(controlClass, 'tabular-nums')}
            type="date"
            value={values.date}
            onChange={(e) => update('date', e.target.value)}
          />
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-3">
          <Field id="booking-start" label="เวลาเริ่ม" error={errors.startTime}>
            {(a11y) => (
              <TimePicker
                {...a11y}
                value={values.startTime}
                isBusy={isStartBusy}
                onChange={(v) => update('startTime', v)}
              />
            )}
          </Field>
          <span
            aria-hidden="true"
            className="mt-[34px] text-stone-300 select-none"
          >
            –
          </span>
          <Field id="booking-end" label="เวลาสิ้นสุด" error={errors.endTime}>
            {(a11y) => (
              <TimePicker
                {...a11y}
                value={values.endTime}
                after={validStart}
                align="end"
                isBusy={isEndBusy}
                onChange={(v) => update('endTime', v)}
              />
            )}
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[13px] text-stone-500">ระยะเวลา</span>
          {DURATIONS.map(({ minutes, label }) => {
            const end = durationEnd(minutes);
            const active = end !== null && end === values.endTime;
            return (
              <button
                key={minutes}
                type="button"
                disabled={end === null}
                aria-pressed={active}
                onClick={() => end && update('endTime', end)}
                className={cn(
                  'h-7 cursor-pointer rounded-md px-2.5 text-[13px] font-medium tabular-nums transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-600',
                  'disabled:cursor-not-allowed disabled:opacity-40',
                  active
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-900/5 text-stone-700 hover:bg-stone-900/10',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-1 flex flex-col gap-2">
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={createBooking.isPending}
        >
          {createBooking.isPending ? 'กำลังจอง…' : 'จองห้อง'}
        </Button>
        <p className="text-center text-xs text-stone-500">
          เวลาประเทศไทย (UTC+7)
        </p>
      </div>
    </form>
  );
}

/** 400 details → errors under matching fields (API field names = form field names). */
function toFieldErrors(error: unknown): BookingFormErrors {
  if (
    !(error instanceof ApiError) ||
    error.code !== ERROR_CODES.VALIDATION_ERROR
  ) {
    return {};
  }
  const result: BookingFormErrors = {};
  for (const detail of error.details) {
    if (FORM_FIELDS.has(detail.field)) {
      result[detail.field as keyof BookingFormErrors] ??= detail.message;
    }
  }
  return result;
}
