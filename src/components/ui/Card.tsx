import React from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  elevated = false,
  noPadding = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-xl border border-seq-border',
        elevated ? 'bg-seq-elevated' : 'bg-seq-surface',
        !noPadding && 'p-4 sm:p-5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 mb-4 border-b border-seq-border',
        className
      )}
      {...props}
    >
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-seq-text truncate">{title}</h3>
        {subtitle && <p className="text-xs text-seq-muted mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
};
