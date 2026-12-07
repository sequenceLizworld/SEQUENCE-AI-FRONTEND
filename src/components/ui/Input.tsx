import React from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAddon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftAddon, className, id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-seq-text">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftAddon && (
            <span className="absolute left-3 text-seq-muted pointer-events-none flex items-center">
              {leftAddon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full min-h-[42px] rounded-lg border bg-seq-canvas px-3 py-2 text-sm text-seq-text',
              'placeholder:text-slate-500 transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-seq-accent/60 focus:border-seq-accent',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error ? 'border-seq-danger focus:ring-seq-danger/60' : 'border-seq-border',
              leftAddon && 'pl-9',
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-seq-danger">{error}</p>}
        {!error && hint && <p className="text-xs text-seq-muted">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
