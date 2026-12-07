import React from 'react';
import { cn } from '@/utils/cn';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        'rounded-xl border border-dashed border-seq-border bg-seq-surface/60 p-8 text-center flex flex-col items-center justify-center',
        className
      )}
    >
      {icon && (
        <div className="h-11 w-11 rounded-xl bg-seq-elevated border border-seq-border flex items-center justify-center text-seq-accent mb-3">
          {icon}
        </div>
      )}
      <h4 className="text-sm font-semibold text-seq-text">{title}</h4>
      <p className="text-xs text-seq-muted max-w-md mt-1 leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
