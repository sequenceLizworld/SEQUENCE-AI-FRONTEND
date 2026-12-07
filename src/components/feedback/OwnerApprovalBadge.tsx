import React from 'react';
import { ShieldCheck, Clock, XCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { Badge, BadgeVariant } from '@/components/ui/Badge';
import { ProposalStatus } from '@/types/swe.types';
import { TaskStatus } from '@/types/brain.types';

export interface OwnerApprovalBadgeProps {
  status: ProposalStatus | TaskStatus;
}

const statusConfig: Record<
  string,
  { label: string; variant: BadgeVariant; icon: React.ReactNode }
> = {
  AWAITING_OWNER_APPROVAL: {
    label: 'Awaiting Owner Approval',
    variant: 'warning',
    icon: <ShieldCheck className="h-3 w-3" />,
  },
  AWAITING_APPROVAL: {
    label: 'Awaiting Owner Approval',
    variant: 'warning',
    icon: <ShieldCheck className="h-3 w-3" />,
  },
  APPROVED: {
    label: 'Owner Approved',
    variant: 'success',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  APPLIED: {
    label: 'Applied',
    variant: 'accent',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  COMPLETED: {
    label: 'Completed',
    variant: 'success',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'danger',
    icon: <XCircle className="h-3 w-3" />,
  },
  FAILED: {
    label: 'Failed',
    variant: 'danger',
    icon: <XCircle className="h-3 w-3" />,
  },
  ROLLED_BACK: {
    label: 'Rolled Back',
    variant: 'neutral',
    icon: <RotateCcw className="h-3 w-3" />,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    variant: 'indigo',
    icon: <Clock className="h-3 w-3" />,
  },
  PENDING: {
    label: 'Pending',
    variant: 'neutral',
    icon: <Clock className="h-3 w-3" />,
  },
  DRAFT: {
    label: 'Draft',
    variant: 'neutral',
    icon: <Clock className="h-3 w-3" />,
  },
  CANCELLED: {
    label: 'Cancelled',
    variant: 'neutral',
    icon: <XCircle className="h-3 w-3" />,
  },
};

export const OwnerApprovalBadge: React.FC<OwnerApprovalBadgeProps> = ({ status }) => {
  const entry = statusConfig[status] ?? {
    label: status,
    variant: 'neutral' as BadgeVariant,
    icon: null,
  };

  return (
    <Badge variant={entry.variant}>
      {entry.icon}
      <span>{entry.label}</span>
    </Badge>
  );
};
