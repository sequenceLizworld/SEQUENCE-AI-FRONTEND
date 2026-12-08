import React, { useState } from 'react';
import { GitPullRequest, Plus, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  Modal,
  Select,
  Textarea,
} from '@/components/ui';
import { OwnerApprovalBadge } from '@/components/feedback/OwnerApprovalBadge';
import type { CodeChangeRecord } from '@/types/swe.types';

export interface ProposeChangeInput {
  filePath: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE';
  proposedContent: string;
  rationale: string;
}

export interface CodeProposalsPanelProps {
  changes: CodeChangeRecord[];
  isProposing: boolean;
  isReviewingId: string | null;
  onProposeChange: (payload: ProposeChangeInput) => Promise<void>;
  onReviewChange: (changeId: string, approved: boolean, applyImmediately: boolean) => void;
}

export const CodeProposalsPanel: React.FC<CodeProposalsPanelProps> = ({
  changes,
  isProposing,
  isReviewingId,
  onProposeChange,
  onReviewChange,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [filePath, setFilePath] = useState('');
  const [changeType, setChangeType] = useState<'CREATE' | 'UPDATE' | 'DELETE'>('UPDATE');
  const [rationale, setRationale] = useState('');
  const [proposedContent, setProposedContent] = useState('');

  const handleSubmit = async () => {
    if (!filePath.trim() || !rationale.trim()) return;
    await onProposeChange({
      filePath: filePath.trim(),
      changeType,
      proposedContent,
      rationale: rationale.trim(),
    });
    setModalOpen(false);
    setFilePath('');
    setRationale('');
    setProposedContent('');
  };

  return (
    <Card className="space-y-4">
      <CardHeader
        title="Code Change Proposals & Diff Governance"
        subtitle="All proposed code mutations enter AWAITING_OWNER_APPROVAL before modifying project files"
        action={
          <Button
            size="sm"
            onClick={() => setModalOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Propose Code Change
          </Button>
        }
      />

      {changes.length === 0 ? (
        <EmptyState
          icon={<GitPullRequest className="h-5 w-5" />}
          title="No Code Change Proposals"
          description="Submit a governed file creation, update, or deletion proposal for review and audited application."
        />
      ) : (
        <div className="space-y-3">
          {changes.map((change) => {
            const awaitingReview = change.status === 'AWAITING_OWNER_APPROVAL';
            const busy = isReviewingId === change.id;

            return (
              <div
                key={change.id}
                className="rounded-xl border border-seq-border bg-seq-canvas/80 p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="indigo">{change.changeType}</Badge>
                      <span className="text-sm font-mono font-semibold text-seq-text break-all">
                        {change.filePath}
                      </span>
                      <OwnerApprovalBadge status={change.status} />
                    </div>
                    <p className="text-xs text-seq-muted leading-relaxed">{change.rationale}</p>
                  </div>

                  {awaitingReview && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busy}
                        onClick={() => onReviewChange(change.id, false, false)}
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => onReviewChange(change.id, true, false)}
                        leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                      >
                        Approve Only
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={busy}
                        onClick={() => onReviewChange(change.id, true, true)}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Approve & Apply
                      </Button>
                    </div>
                  )}
                </div>

                {change.diffSummary && (
                  <p className="text-[11px] font-mono text-seq-accent">{change.diffSummary}</p>
                )}

                {change.proposedContent && (
                  <details className="rounded-lg border border-seq-border bg-seq-surface/70 p-2.5">
                    <summary className="cursor-pointer text-xs font-medium text-seq-text select-none">
                      Inspect Proposed File Content
                    </summary>
                    <pre className="mt-2 text-xs font-mono text-seq-text overflow-x-auto max-h-56">
                      {change.proposedContent}
                    </pre>
                  </details>
                )}

                <p className="text-[11px] text-seq-muted">
                  Proposed {new Date(change.createdAt).toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Propose Governed Code Change"
        subtitle="Creates an audited CodeChange record in AWAITING_OWNER_APPROVAL state"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={isProposing}
              disabled={!filePath.trim() || rationale.trim().length < 5}
              onClick={handleSubmit}
            >
              Submit Proposal
            </Button>
          </>
        }
      >
        <AlertBanner
          variant="info"
          title="Human-in-the-Loop Safeguard"
          description="Submitting a proposal never overwrites active project files until an authorized reviewer approves and applies it."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Target File Path"
              placeholder="src/services/auth.service.ts"
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
            />
          </div>
          <Select
            label="Change Type"
            value={changeType}
            onChange={(e) => setChangeType(e.target.value as 'CREATE' | 'UPDATE' | 'DELETE')}
            options={[
              { value: 'UPDATE', label: 'UPDATE' },
              { value: 'CREATE', label: 'CREATE' },
              { value: 'DELETE', label: 'DELETE' },
            ]}
          />
        </div>

        <Input
          label="Engineering Rationale"
          placeholder="Explain why this change is needed and any security implications..."
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
        />

        {changeType !== 'DELETE' && (
          <Textarea
            label="Proposed File Content"
            rows={10}
            className="font-mono text-xs"
            value={proposedContent}
            onChange={(e) => setProposedContent(e.target.value)}
            placeholder="// Complete proposed file content..."
          />
        )}
      </Modal>
    </Card>
  );
};
