/** Shared control look for <input> / <select>. */
export const controlClass = [
  'block h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-[15px] text-stone-900',
  'placeholder:text-stone-400 transition-colors',
  'hover:border-stone-400',
  'focus:border-accent-600 focus:outline-none focus:ring-3 focus:ring-accent-500/15',
  'aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/15',
  'disabled:cursor-not-allowed disabled:bg-stone-50',
].join(' ');

/** <select> with a custom chevron instead of the native arrow. */
export const selectClass = [
  controlClass,
  'select-chevron cursor-pointer appearance-none pr-9',
].join(' ');

export const labelClass = 'text-[13px] font-medium text-stone-600';
