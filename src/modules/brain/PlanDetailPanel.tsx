import React from 'react';
import {
  Play,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Wrench,
} from 'lucide-react';
import { AlertBanner, Badge, Button, Card, CardHeader, EmptyState } from '@/components/ui';
import { OwnerApprovalBadge } from '@/components/feedback/OwnerApprovalBadge';
import type { BrainPlanRecord, BrainTaskRecord } from '@/types/brain.types';

export interface PlanDetailPanelProps {
  plan: BrainPlanRecord | null;
  isExecuting: boolean;
  onExecutePlan: (planId: string) => void;
  onOpenApprovalModal: (task: BrainTaskRecord) => void;
}

export const PlanDetailPanel: React.FC<PlanDetailPanelProps> = ({
  plan,
  isExecuting,
  onExecutePlan,
  onOpenApprovalModal,
}) => {
  if (!plan) {
    return (
      <EmptyState
        icon={<Clock className="h-5 w-5" />}
        title="No Execution Plan Selected"
        description="Select an existing AI Brain plan from the list or synthesize a new goal above to inspect its task graph."
      />
    );
  }

  const orderedTasks = [...plan.tasks].sort((a, b) => a.stepOrder - b.stepOrder);
  const awaitingApprovalTasks = orderedTasks.filter((t) => t.status === 'AWAITING_APPROVAL');
  const hasRunnableTasks = orderedTasks.some(
    (t) => t.status === 'PENDING' || t.status === 'APPROVED'
  );

  return (
    <Card className="space-y-5">
      <CardHeader
        title={plan.goal}
        subtitle={`Plan ID: ${plan.id} • Created ${new Date(plan.createdAt).toLocaleString()}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <OwnerApprovalBadge status={plan.status} />
            <Button
              size="sm"
              isLoading={isExecuting}
              disabled={!hasRunnableTasks || isExecuting}
              onClick={() => onExecutePlan(plan.id)}
              leftIcon={<Play className="h-3.5 w-3.5" />}
            >
              Execute Ready Steps
            </Button>
          </div>
        }
      />

      {plan.summary && (
        <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3.5 text-xs sm:text-sm text-seq-text leading-relaxed">
          {plan.summary}
        </div>
      )}

      {awaitingApprovalTasks.length > 0 && (
        <AlertBanner
          variant="warning"
          title={`${awaitingApprovalTasks.length} Task(s) Paused for Human-in-the-Loop Approval`}
          description="Execution cannot advance past governed steps until an authorized operator explicitly approves or rejects each pending task."
        />
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
            Decomposed Task Pipeline ({orderedTasks.length} steps)
          </h4>
        </div>

        <div className="space-y-3">
          {orderedTasks.map((task) => {
            const needsApproval = task.status === 'AWAITING_APPROVAL';
            return (
              <div
                key={task.id}
                className="rounded-xl border border-seq-border bg-seq-canvas/80 p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral">Step {task.stepOrder}</Badge>
                      <h5 className="text-sm font-semibold text-seq-text">{task.title}</h5>
                      <OwnerApprovalBadge status={task.status} />
                      {task.requiresApproval && (
                        <Badge variant="warning">
                          <ShieldCheck className="h-3 w-3" />
                          <span>Governed</span>
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-seq-muted leading-relaxed">{task.description}</p>
                  </div>

                  {needsApproval && (
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => onOpenApprovalModal(task)}
                      leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                      className="shrink-0"
                    >
                      Review & Approve
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-seq-muted">
                  {task.toolName && (
                    <span className="inline-flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-seq-accent" />
                      <span>Tool: {task.toolName}</span>
                    </span>
                  )}
                  {task.approvedAt && (
                    <span className="inline-flex items-center gap-1 text-seq-success">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Approved {new Date(task.approvedAt).toLocaleString()}</span>
                    </span>
                  )}
                  {task.status === 'REJECTED' && (
                    <span className="inline-flex items-center gap-1 text-seq-danger">
                      <XCircle className="h-3 w-3" />
                      <span>Rejected by operator</span>
                    </span>
                  )}
                </div>

                {task.errorMessage && (
                  <div className="rounded-lg border border-rose-800/70 bg-rose-950/40 p-2.5 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-seq-danger shrink-0 mt-0.5" />
                    <span>{task.errorMessage}</span>
                  </div>
                )}

                {task.outputResult && (
                  <details className="rounded-lg border border-seq-border bg-seq-surface/70 p-2.5">
                    <summary className="cursor-pointer text-xs font-medium text-seq-accent select-none">
                      View Execution Output Payload
                    </summary>
                    <pre className="mt-2 text-xs text-seq-text overflow-x-auto max-h-48">
                      {JSON.stringify(task.outputResult, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
