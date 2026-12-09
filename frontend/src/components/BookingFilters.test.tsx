import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ROOMS } from '../test/fixtures';
import { BookingFilters } from './BookingFilters';

function setup(date = '2026-12-09', today = '2026-12-09') {
  const onDateChange = vi.fn();
  const onRoomChange = vi.fn();
  render(
    <BookingFilters
      date={date}
      today={today}
      roomId={undefined}
      rooms={ROOMS}
      onDateChange={onDateChange}
      onRoomChange={onRoomChange}
    />,
  );
  return { onDateChange, onRoomChange, user: userEvent.setup() };
}

describe('BookingFilters', () => {
  it('steps to the previous / next day', async () => {
    const { onDateChange, user } = setup('2026-12-31');
    await user.click(screen.getByRole('button', { name: 'วันถัดไป' }));
    expect(onDateChange).toHaveBeenLastCalledWith('2027-01-01');
    await user.click(screen.getByRole('button', { name: 'วันก่อนหน้า' }));
    expect(onDateChange).toHaveBeenLastCalledWith('2026-12-30');
  });

  it('"วันนี้" jumps to today and is disabled when already on today', async () => {
    const { onDateChange, user } = setup('2026-12-01', '2026-12-09');
    await user.click(screen.getByRole('button', { name: 'วันนี้' }));
    expect(onDateChange).toHaveBeenCalledWith('2026-12-09');
  });

  it('disables "วันนี้" on today', () => {
    setup();
    expect(screen.getByRole('button', { name: 'วันนี้' })).toBeDisabled();
  });

  it('filters by room', async () => {
    const { onRoomChange, user } = setup();
    await user.selectOptions(screen.getByLabelText('ห้อง'), '2');
    expect(onRoomChange).toHaveBeenCalledWith(2);
    await user.selectOptions(screen.getByLabelText('ห้อง'), '');
    expect(onRoomChange).toHaveBeenLastCalledWith(undefined);
  });
});
