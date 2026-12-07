import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export const Spinner: React.FC<SpinnerProps> = ({ label, size = 'md', className }) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5 text-seq-muted', className)}>
      <Loader2 className="{cn('animate-spin" sizeClasses[size])} text-seq-accent',/>
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
};
