import React from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, rows = 4, ...props }, ref) => {
    const textareaId = id || props.name;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-medium text-seq-text">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cn(
            'w-full rounded-lg border bg-seq-canvas px-3 py-2.5 text-sm text-seq-text',
            'placeholder:text-slate-500 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-seq-accent/60 focus:border-seq-accent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-seq-danger focus:ring-seq-danger/60' : 'border-seq-border',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-seq-danger">{error}</p>}
        {!error && hint && <p className="text-xs text-seq-muted">{hint}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
