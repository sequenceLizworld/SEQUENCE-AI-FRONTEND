import React, { useState } from 'react';
import { ShieldCheck, XCircle, CheckCircle2 } from 'lucide-react';
import { AlertBanner, Badge, Button, Modal, Textarea } from '@/components/ui';
import type { BrainTaskRecord } from '@/types/brain.types';

export interface TaskApprovalModalProps {
  task: BrainTaskRecord | null;
  isSubmitting: boolean;
  onClose: () => void;
  onDecision: (taskId: string, approved: boolean, notes?: string) => void;
}

export const TaskApprovalModal: React.FC<TaskApprovalModalProps> = ({
  task,
  isSubmitting,
  onClose,
  onDecision,
}) => {
  const [notes, setNotes] = useState('');

  if (!task) return null;

  const handleConfirm = (approved: boolean) => {
    onDecision(task.id, approved, notes.trim() || undefined);
    setNotes('');
  };

  return (
    <Modal
      open={Boolean(task)}
      onClose={onClose}
      title={`Governance Review — Step #${task.stepOrder}: ${task.title}`}
      subtitle="Human-in-the-loop authorization gate enforced by SEQUENCE-AI-BACKEND"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isSubmitting}
            onClick={() => handleConfirm(false)}
            leftIcon={<XCircle className="h-4 w-4" />}
          >
            Reject Task
          </Button>
          <Button
            variant="primary"
            isLoading={isSubmitting}
            onClick={() => handleConfirm(true)}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Approve Task Execution
          </Button>
        </>
      }
    >
      <AlertBanner
        variant="warning"
        title="Explicit Authorization Required"
        description="This task modifies state, triggers external operations, or exceeds autonomous risk thresholds. Inspect the payload below before approving."
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="indigo">Tool: {task.toolName || 'reasoning-step'}</Badge>
          <Badge variant="warning">
            <ShieldCheck className="h-3 w-3" />
            <span>AWAITING_APPROVAL</span>
          </Badge>
        </div>

        <p className="text-sm text-seq-text leading-relaxed">{task.description}</p>
      </div>

      {task.inputPayload && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-seq-muted">
            Structured Input Payload
          </p>
          <pre className="rounded-xl border border-seq-border bg-seq-canvas p-3 text-xs text-seq-text overflow-x-auto max-h-56">
            {JSON.stringify(task.inputPayload, null, 2)}
          </pre>
        </div>
      )}

      <Textarea
        label="Audit Review Notes (Optional)"
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Document approval rationale or rejection reason for the audit log..."
      />
    </Modal>
  );
};
