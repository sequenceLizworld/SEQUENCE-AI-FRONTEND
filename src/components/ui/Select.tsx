import React from 'react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, className, id, ...props }, ref) => {
    const selectId = id || props.name;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-xs font-medium text-seq-text">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full min-h-[42px] rounded-lg border bg-seq-canvas px-3 py-2 text-sm text-seq-text',
            'focus:outline-none focus:ring-2 focus:ring-seq-accent/60 focus:border-seq-accent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-seq-danger' : 'border-seq-border',
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-seq-danger">{error}</p>}
        {!error && hint && <p className="text-xs text-seq-muted">{hint}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
