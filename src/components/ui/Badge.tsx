import React from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'accent' | 'indigo' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-800/90 text-seq-muted border-slate-700',
  accent: 'bg-sky-950/80 text-seq-accent border-sky-800/70',
  indigo: 'bg-indigo-950/80 text-indigo-300 border-indigo-800/70',
  success: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/70',
  warning: 'bg-amber-950/80 text-amber-300 border-amber-800/70',
  danger: 'bg-rose-950/80 text-rose-300 border-rose-800/70',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  className,
  children,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tracking-wide',
        badgeStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
