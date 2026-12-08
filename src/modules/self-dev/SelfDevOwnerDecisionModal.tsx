import React, { useEffect, useState } from 'react';
import { ShieldCheck, XCircle, Play, RotateCcw } from 'lucide-react';
import { AlertBanner, Button, Modal, Textarea } from '@/components/ui';
import type { SelfDevProposalRecord } from '@/types/selfDev.types';

export type SelfDevOwnerActionType = 'approve' | 'reject' | 'apply' | 'rollback';

export interface SelfDevOwnerDecisionModalProps {
  proposal: SelfDevProposalRecord | null;
  action: SelfDevOwnerActionType | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirmAction: (params: {
    proposalId: string;
    action: SelfDevOwnerActionType;
    reviewNotes?: string;
  }) => Promise<void>;
}

export const SelfDevOwnerDecisionModal: React.FC<SelfDevOwnerDecisionModalProps> = ({
  proposal,
  action,
  isSubmitting,
  onClose,
  onConfirmAction,
}) => {
  const [reviewNotes, setReviewNotes] = useState('');
  const [ownerExecutionAck, setOwnerExecutionAck] = useState(false);

  useEffect(() => {
    if (!action) return;
    setReviewNotes('');
    setOwnerExecutionAck(false);
  }, [action, proposal?.id]);

  if (!proposal || !action) return null;

  const titleMap: Record<SelfDevOwnerActionType, string> = {
    approve: `OWNER Approval — ${proposal.title}`,
    reject: `OWNER Rejection — ${proposal.title}`,
    apply: `Execute Approved Self-Modification — ${proposal.title}`,
    rollback: `Atomic Snapshot Rollback — ${proposal.title}`,
  };

  const isSubmitDisabled =
    isSubmitting ||
    (action === 'reject' && reviewNotes.trim().length < 3) ||
    (action === 'apply' && !ownerExecutionAck);

  const handleConfirm = async () => {
    if (isSubmitDisabled) return;
    await onConfirmAction({
      proposalId: proposal.id,
      action,
      reviewNotes: reviewNotes.trim() || undefined,
    });
  };

  return (
    <Modal
      open={Boolean(proposal && action)}
      onClose={onClose}
      title={titleMap[action]}
      subtitle={`Proposal ID: ${proposal.id} • Risk Level: ${proposal.riskLevel}`}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant={action === 'reject' || action === 'rollback' ? 'danger' : 'primary'}
            isLoading={isSubmitting}
            disabled={isSubmitDisabled}
            onClick={handleConfirm}
            leftIcon={
              action === 'approve' ? (
                <ShieldCheck className="h-4 w-4" />
              ) : action === 'reject' ? (
                <XCircle className="h-4 w-4" />
              ) : action === 'apply' ? (
                <Play className="h-4 w-4" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )
            }
          >
            {action === 'approve'
              ? 'Approve Proposal'
              : action === 'reject'
                ? 'Reject Proposal'
                : action === 'apply'
                  ? 'Confirm & Apply Changes'
                  : 'Execute Rollback'}
          </Button>
        </>
      }
    >
      {action === 'apply' && (
        <AlertBanner
          variant="danger"
          title="Critical Owner Execution Gate (confirmOwnerExecution: true)"
          description="Applying this proposal creates an immutable pre-apply snapshot in PostgreSQL and writes the approved modifications to the target files."
        />
      )}

      {action === 'rollback' && (
        <AlertBanner
          variant="warning"
          title="Restore Pre-Apply Snapshot"
          description="Restores all modified files to their exact byte-for-byte state captured immediately prior to application."
        />
      )}

      {action === 'approve' && (
        <AlertBanner
          variant="info"
          title="Two-Step Governance"
          description="Approving marks this proposal APPROVED. File writes still require a separate explicit Execute step by the platform OWNER."
        />
      )}

      <div className="rounded-xl border border-seq-border bg-seq-canvas/80 p-3.5 text-xs space-y-1.5">
        <p className="text-seq-muted">
          Target Files:{' '}
          <span className="font-mono text-seq-text">{proposal.targetFiles.join(', ')}</span>
        </p>
        <p className="text-seq-muted">
          Sandbox Status:{' '}
          <span className="text-seq-text font-medium">
            {proposal.sandboxPassed === true
              ? 'PASSED'
              : proposal.sandboxPassed === false
                ? 'FAILED'
                : 'Not Run'}
          </span>
        </p>
      </div>

      {(action === 'approve' || action === 'reject') && (
        <Textarea
          label={
            action === 'reject'
              ? 'Rejection Reason (Required for Audit Log)'
              : 'Owner Review Notes (Optional)'
          }
          rows={3}
          value={reviewNotes}
          onChange={(e) => setReviewNotes(e.target.value)}
          placeholder={
            action === 'reject'
              ? 'Document why this self-development proposal was rejected...'
              : 'Optional verification notes...'
          }
        />
      )}

      {action === 'apply' && (
        <label className="flex items-start gap-2.5 rounded-xl border border-rose-800/70 bg-rose-950/40 p-3.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={ownerExecutionAck}
            onChange={(e) => setOwnerExecutionAck(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-rose-700 bg-seq-canvas text-seq-danger"
          />
          <span className="text-xs text-rose-100 leading-relaxed">
            I am the authorized platform <strong>OWNER</strong> and explicitly confirm execution of
            these reviewed file changes (<code>confirmOwnerExecution: true</code>).
          </span>
        </label>
      )}
    </Modal>
  );
};
