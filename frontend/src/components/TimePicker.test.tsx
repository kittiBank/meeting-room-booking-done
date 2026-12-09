import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TimePicker, type TimePickerProps } from './TimePicker';

function Harness(
  props: Partial<TimePickerProps> & {
    initial?: string;
    onValue?: (v: string) => void;
  },
) {
  const { initial = '', onValue, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <>
      <label htmlFor="tp">เวลา</label>
      <TimePicker
        id="tp"
        value={value}
        onChange={(v) => {
          setValue(v);
          onValue?.(v);
        }}
        {...rest}
      />
      <button type="button">elsewhere</button>
    </>
  );
}

const input = () => screen.getByRole('combobox', { name: 'เวลา' });
const hours = () => screen.getByRole('listbox', { name: 'ชั่วโมง' });
const minutes = () => screen.getByRole('listbox', { name: 'นาที' });

describe('TimePicker', () => {
  it('opens an hour column (00–23) and a minute column (every 10 min)', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(input());
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    const hourOptions = within(hours()).getAllByRole('option');
    expect(hourOptions).toHaveLength(24);
    expect(hourOptions[0]).toHaveTextContent('00');
    expect(hourOptions[23]).toHaveTextContent('23');
    expect(
      within(minutes())
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['00', '10', '20', '30', '40', '50']);
  });

  it('picks hour then minute; the minute closes the picker', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(input());

    await user.click(within(hours()).getByRole('option', { name: '10' }));
    expect(input()).toHaveValue('10:00');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(within(minutes()).getByRole('option', { name: '30' }));
    expect(input()).toHaveValue('10:30');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('changing the hour keeps the chosen minute', async () => {
    const user = userEvent.setup();
    render(<Harness initial="09:40" />);
    await user.click(input());
    expect(within(hours()).getByRole('option', { name: '09' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await user.click(within(hours()).getByRole('option', { name: '14' }));
    expect(input()).toHaveValue('14:40');
  });

  it('normalizes typed input on blur ("930" → "09:30")', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    await user.type(input(), '930');
    await user.click(screen.getByRole('button', { name: 'elsewhere' }));
    expect(input()).toHaveValue('09:30');
    expect(onValue).toHaveBeenLastCalledWith('09:30');
  });

  it('keeps unparseable text so validation can flag it', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), 'abc');
    await user.click(screen.getByRole('button', { name: 'elsewhere' }));
    expect(input()).toHaveValue('abc');
  });

  it('ArrowUp / ArrowDown step by 10 minutes, Escape closes', async () => {
    const user = userEvent.setup();
    render(<Harness initial="09:50" />);
    await user.click(input());
    await user.keyboard('{ArrowDown}');
    expect(input()).toHaveValue('10:00');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(input()).toHaveValue('09:40');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('after=start: earlier hours/minutes are disabled', async () => {
    const user = userEvent.setup();
    render(<Harness after="09:20" />);
    await user.click(input());
    expect(within(hours()).getByRole('option', { name: '08' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(
      within(hours()).getByRole('option', { name: '09' }),
    ).not.toHaveAttribute('aria-disabled', 'true');

    // picking 09 jumps to the first minute after the start
    await user.click(within(hours()).getByRole('option', { name: '09' }));
    expect(input()).toHaveValue('09:30');
    expect(
      within(minutes()).getByRole('option', { name: '20' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks busy minutes of the selected hour', async () => {
    const user = userEvent.setup();
    render(<Harness initial="10:30" isBusy={(t) => t === '10:00'} />);
    await user.click(input());
    expect(
      within(minutes()).getByRole('option', { name: /^00/ }),
    ).toHaveTextContent('ไม่ว่าง');
    expect(
      within(minutes()).getByRole('option', { name: /^10/ }),
    ).not.toHaveTextContent('ไม่ว่าง');
  });

  it('does not open when the value changes without focus (e.g. autofill)', () => {
    render(<Harness />);
    fireEvent.change(input(), { target: { value: '09:30' } });
    expect(input()).toHaveValue('09:30');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
