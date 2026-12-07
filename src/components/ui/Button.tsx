import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-seq-accent text-slate-950 font-semibold hover:bg-sky-300 focus-visible:ring-seq-accent shadow-sm',
  secondary:
    'bg-seq-indigo text-white font-medium hover:bg-indigo-500 focus-visible:ring-seq-indigo shadow-sm',
  outline:
    'border border-seq-border bg-seq-surface text-seq-text hover:bg-seq-elevated hover:border-slate-600 focus-visible:ring-seq-accent',
  ghost:
    'bg-transparent text-seq-muted hover:text-seq-text hover:bg-seq-elevated/70 focus-visible:ring-seq-accent',
  danger:
    'bg-seq-danger text-white font-medium hover:bg-rose-500 focus-visible:ring-seq-danger shadow-sm',
  warning:
    'bg-seq-warning text-slate-950 font-semibold hover:bg-amber-400 focus-visible:ring-seq-warning shadow-sm',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'min-h-[42px] px-4 py-2 text-sm rounded-lg gap-2',
  lg: 'min-h-[46px] px-5 py-2.5 text-base rounded-xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-seq-canvas',
          'disabled:opacity-50 disabled:pointer-events-none select-none',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin shrink-0"/>
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
