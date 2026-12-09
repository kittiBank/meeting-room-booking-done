import { useEffect, useState, type FormEvent } from 'react';
import type { Booking } from '../api/types';
import { useCancelBooking } from '../hooks/queries';
import { formatBangkokTime } from '../lib/date';
import {
  CANCEL_CODE_LENGTH,
  cancelCodeCharCount,
  formatCancelCodeInput,
  isCompleteCancelCode,
} from '../lib/cancel-code';
import { getErrorMessage } from '../lib/error-messages';
import { Alert } from './ui/Alert';
import { Button } from './ui/Button';
import { cn } from './ui/cn';
import { controlClass, labelClass } from './ui/styles';

interface CancelDialogProps {
  booking: Booking;
  roomName: string;
  onClose: () => void;
  onCancelled: (booking: Booking) => void;
}

export function CancelDialog({
  booking,
  roomName,
  onClose,
  onCancelled,
}: CancelDialogProps) {
  const [code, setCode] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const cancelBooking = useCancelBooking();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const charCount = cancelCodeCharCount(code);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cancelCode = formatCancelCodeInput(code);
    if (!cancelCode) {
      setInputError('กรุณากรอกรหัสยกเลิก');
      return;
    }
    if (!isCompleteCancelCode(cancelCode)) {
      setInputError(
        `รหัสยกเลิกต้องมี ${CANCEL_CODE_LENGTH} ตัวอักษร (เช่น K7Q2-M9XA)`,
      );
      return;
    }
    cancelBooking.mutate(
      { id: booking.id, cancelCode },
      { onSuccess: (cancelled) => onCancelled(cancelled) },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 grid animate-fade place-items-center bg-stone-950/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-dialog-title"
        className="w-full max-w-sm animate-pop rounded-2xl bg-white p-6 shadow-2xl shadow-stone-950/20"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="cancel-dialog-title" className="text-lg font-semibold">
          ยกเลิกการจอง
        </h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-stone-50 px-3.5 py-3 text-sm">
          <dt className="text-stone-500">ห้อง</dt>
          <dd className="font-medium">{roomName}</dd>
          <dt className="text-stone-500">ผู้จอง</dt>
          <dd className="font-medium break-words">{booking.bookerName}</dd>
          <dt className="text-stone-500">เวลา</dt>
          <dd className="font-mono font-medium tabular-nums">
            {formatBangkokTime(booking.startTime)} –{' '}
            {formatBangkokTime(booking.endTime)}
          </dd>
        </dl>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 flex flex-col gap-4"
        >
          {cancelBooking.isError && (
            <Alert tone="error">{getErrorMessage(cancelBooking.error)}</Alert>
          )}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <label htmlFor="cancel-code" className={labelClass}>
                รหัสยกเลิก
              </label>
              <span
                aria-hidden="true"
                className={cn(
                  'font-mono text-xs tabular-nums transition-colors',
                  charCount === CANCEL_CODE_LENGTH
                    ? 'text-accent-600'
                    : 'text-stone-400',
                )}
              >
                {charCount}/{CANCEL_CODE_LENGTH}
              </span>
            </div>
            <input
              id="cancel-code"
              type="text"
              className={cn(
                controlClass,
                'h-11 text-center font-mono text-lg tracking-[0.15em] uppercase placeholder:tracking-[0.15em]',
              )}
              autoFocus
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="XXXX-XXXX"
              value={code}
              aria-invalid={Boolean(inputError)}
              aria-describedby={
                inputError ? 'cancel-code-error' : 'cancel-code-hint'
              }
              onChange={(e) => {
                setCode(formatCancelCodeInput(e.target.value));
                setInputError(null);
                cancelBooking.reset();
              }}
            />
            {inputError ? (
              <p id="cancel-code-error" className="text-[13px] text-red-600">
                {inputError}
              </p>
            ) : (
              <p id="cancel-code-hint" className="text-[13px] text-stone-500">
                ตัวอักษรหรือตัวเลข {CANCEL_CODE_LENGTH} หลัก ที่ได้ตอนจองสำเร็จ
              </p>
            )}
          </div>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <Button onClick={onClose}>ปิด</Button>
            <Button
              type="submit"
              variant="danger"
              disabled={cancelBooking.isPending}
            >
              {cancelBooking.isPending ? 'กำลังยกเลิก…' : 'ยืนยันยกเลิก'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
