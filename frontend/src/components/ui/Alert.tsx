import type { ReactNode } from 'react';
import { cn } from './cn';
import { AlertCircle, Check } from './icons';

interface AlertProps {
  tone: 'error' | 'success';
  children: ReactNode;
  className?: string;
}

/** Inline message. Errors use role="alert", success role="status". */
export function Alert({ tone, children, className }: AlertProps) {
  const isError = tone === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'flex animate-fade items-start gap-2 rounded-lg px-3 py-2.5 text-sm',
        isError
          ? 'bg-red-50 text-red-800 ring-1 ring-red-200 ring-inset'
          : 'bg-accent-50 text-accent-700 ring-1 ring-accent-100 ring-inset',
        className,
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 shrink-0" />
      ) : (
        <Check className="mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </div>
  );
}
