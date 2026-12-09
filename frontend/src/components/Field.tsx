import type { ReactElement } from 'react';
import { cn } from './ui/cn';
import { labelClass } from './ui/styles';

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  className?: string;
  /** Receives a11y props to spread on the control */
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => ReactElement;
}

export function Field({ id, label, error, className, children }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
