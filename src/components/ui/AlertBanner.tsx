import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertBannerProps {
  variant?: AlertVariant;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const config: Record<
  AlertVariant,
  { wrapper: string; icon: React.ReactNode }
> = {
  info: {
    wrapper: 'border-sky-800/80 bg-sky-950/50 text-sky-200',
    icon: <Info className="h-4 w-4 text-seq-accent shrink-0 mt-0.5"/>,
  },
  success: {
    wrapper: 'border-emerald-800/80 bg-emerald-950/50 text-emerald-200',
    icon: <CheckCircle2 className="h-4 w-4 text-seq-success shrink-0 mt-0.5"/>,
  },
  warning: {
    wrapper: 'border-amber-800/80 bg-amber-950/50 text-amber-200',
    icon: <AlertTriangle className="h-4 w-4 text-seq-warning shrink-0 mt-0.5"/>,
  },
  danger: {
    wrapper: 'border-rose-800/80 bg-rose-950/50 text-rose-200',
    icon: <AlertCircle className="h-4 w-4 text-seq-danger shrink-0 mt-0.5"/>,
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant = 'info',
  title,
  description,
  action,
  className,
}) => {
  const current = config[variant];

  return (
    <div
      role="alert"
      className={cn(
        'rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3',
        current.wrapper,
        className
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {current.icon}
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold">{title}</p>
          {description && (
            <p className="text-xs opacity-90 mt-0.5 leading-relaxed break-words">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
