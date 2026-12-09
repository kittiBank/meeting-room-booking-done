import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROOMS, at, makeBooking } from '../test/fixtures';
import { DayTimeline } from './DayTimeline';

function renderTimeline(bookings = [makeBooking()], nowMinutes?: number) {
  const { container } = render(
    <DayTimeline
      date="2026-12-09"
      rooms={ROOMS}
      bookings={bookings}
      nowMinutes={nowMinutes}
    />,
  );
  return container;
}

describe('DayTimeline', () => {
  it('always shows the whole day: hour labels 00 … 24', () => {
    const container = renderTimeline([]);
    const labels = [
      ...container.querySelectorAll('[data-testid="hour-label"]'),
    ].map((el) => el.textContent);
    expect(labels).toHaveLength(25);
    expect(labels[0]).toBe('00');
    expect(labels[12]).toBe('12');
    expect(labels[24]).toBe('24');
  });

  it('positions bookings as a fraction of 24 hours', () => {
    const container = renderTimeline([
      makeBooking({ startTime: at('09:00'), endTime: at('12:00') }),
    ]);
    const block = container.querySelector<HTMLElement>(
      '[data-testid="booking-block"]',
    );
    expect(block?.style.left).toBe('37.5%'); // 9 / 24
    expect(block?.style.width).toBe('12.5%'); // 3 / 24
  });

  it('draws the now marker at the current minute', () => {
    const container = renderTimeline([], 18 * 60);
    const marker = container.querySelector<HTMLElement>(
      '[data-testid="now-marker"]',
    );
    expect(marker?.style.left).toBe('75%');
  });
});
