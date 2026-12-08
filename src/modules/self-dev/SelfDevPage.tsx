import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Wrench,
  Plus,
  ShieldCheck,
  XCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { PageHeader } from '@/components/layout';
import { AlertBanner, Badge, Button, Card, EmptyState, Spinner } from '@/components/ui';
import { ApiErrorAlert } from '@/components/feedback/ApiErrorAlert';
import { OwnerApprovalBadge } from '@/components/feedback/OwnerApprovalBadge';
import { selfDevApi, type InspectSelfDevRequest } from '@/api/endpoints/selfDev.api';
import { normalizeApiError, type ApiClientError } from '@/api/apiError';
import { useAuthStore } from '@/store/auth.store';
import type { SelfDevProposalRecord } from '@/types/selfDev.types';
import { SelfDevInspectModal } from './SelfDevInspectModal';
import {
  SelfDevOwnerDecisionModal,
  type SelfDevOwnerActionType,
} from './SelfDevOwnerDecisionModal';

export const SelfDevPage: React.FC = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isOwner = user?.role === 'OWNER';

  const [inspectOpen, setInspectOpen] = useState(false);
  const [decisionProposal, setDecisionProposal] = useState<SelfDevProposalRecord | null>(null);
  const [decisionAction, setDecisionAction] = useState<SelfDevOwnerActionType | null>(null);
  const [selfDevError, setSelfDevError] = useState<ApiClientError | null>(null);

  const proposalsQuery = useQuery({
    queryKey: ['self-dev', 'proposals'],
    queryFn: () => selfDevApi.listProposals(),
  });

  const inspectMutation = useMutation({
    mutationFn: (payload: InspectSelfDevRequest) => selfDevApi.inspect(payload),
    onSuccess: () => {
      setSelfDevError(null);
      setInspectOpen(false);
      queryClient.invalidateQueries({ queryKey: ['self-dev', 'proposals'] });
    },
    onError: (err) => setSelfDevError(normalizeApiError(err)),
  });

  const ownerDecisionMutation = useMutation({
    mutationFn: async (params: {
      proposalId: string;
      action: SelfDevOwnerActionType;
      reviewNotes?: string;
    }) => {
      if (params.action === 'approve') {
        return selfDevApi.approveProposal(params.proposalId, params.reviewNotes);
      }
      if (params.action === 'reject') {
        return selfDevApi.rejectProposal(
          params.proposalId,
          params.reviewNotes || 'Rejected by platform Owner.'
        );
      }
      if (params.action === 'apply') {
        return selfDevApi.applyProposal(params.proposalId);
      }
      return selfDevApi.rollbackProposal(params.proposalId);
    },
    onSuccess: () => {
      setSelfDevError(null);
      setDecisionProposal(null);
      setDecisionAction(null);
      queryClient.invalidateQueries({ queryKey: ['self-dev', 'proposals'] });
    },
    onError: (err) => setSelfDevError(normalizeApiError(err)),
  });

  const openDecisionModal = (proposal: SelfDevProposalRecord, action: SelfDevOwnerActionType) => {
    setDecisionProposal(proposal);
    setDecisionAction(action);
  };

  const proposals = proposalsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Controlled Self-Development & Owner Governance"
        description="Audited code inspection, sandbox verification, and strict OWNER-only approval, execution, and snapshot rollback."
        badge={
          <Badge variant={isOwner ? 'accent' : 'warning'}>
            <Wrench className="h-3 w-3" />
            <span>{isOwner ? 'OWNER Governance Active' : 'ADMIN Read/Inspect Mode'}</span>
          </Badge>
        }
        actions={
          <Button onClick={() => setInspectOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            New Inspection Proposal
          </Button>
        }
      />

      {!isOwner && (
        <AlertBanner
          variant="warning"
          title="OWNER Exclusive Execution Gate"
          description="You are signed in as ADMIN. You can inspect target modules and queue proposals, but only the platform OWNER can approve, reject, apply, or roll back self-development changes."
        />
      )}

      <ApiErrorAlert error={selfDevError} />

      {proposalsQuery.isLoading ? (
        <Card className="p-8 flex justify-center">
          <Spinner label="Loading self-development proposals..." />
        </Card>
      ) : proposals.length === 0 ? (
        <EmptyState
          icon={<Wrench className="h-5 w-5" />}
          title="No Self-Development Proposals"
          description="Submit a scoped inspection proposal to analyze backend modules and generate audited diffs for Owner review."
          action={
            <Button onClick={() => setInspectOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Create Inspection Proposal
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {proposals.map((proposal) => {
            const isAwaitingApproval = proposal.status === 'AWAITING_OWNER_APPROVAL';
            const isApproved = proposal.status === 'APPROVED';
            const isApplied = proposal.status === 'APPLIED';

            return (
              <Card key={proposal.id} className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-seq-text">{proposal.title}</h3>
                      <OwnerApprovalBadge status={proposal.status} />
                      <Badge
                        variant={
                          proposal.riskLevel === 'HIGH' || proposal.riskLevel === 'CRITICAL'
                            ? 'danger'
                            : proposal.riskLevel === 'MEDIUM'
                              ? 'warning'
                              : 'neutral'
                        }
                      >
                        Risk: {proposal.riskLevel}
                      </Badge>
                      {proposal.sandboxPassed === true && (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Sandbox Passed</span>
                        </Badge>
                      )}
                      {proposal.sandboxPassed === false && (
                        <Badge variant="danger">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Sandbox Failed</span>
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-seq-muted leading-relaxed">
                      {proposal.rationale}
                    </p>
                  </div>

                  {/* OWNER-only Governance Action Bar */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isOwner ? (
                      <Badge variant="neutral">
                        <Lock className="h-3 w-3" />
                        <span>Awaiting OWNER</span>
                      </Badge>
                    ) : (
                      <>
                        {isAwaitingApproval && (
                          <>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => openDecisionModal(proposal, 'reject')}
                              leftIcon={<XCircle className="h-3.5 w-3.5" />}
                            >
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => openDecisionModal(proposal, 'approve')}
                              leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                            >
                              Approve
                            </Button>
                          </>
                        )}

                        {isApproved && (
                          <Button
                            size="sm"
                            variant="warning"
                            onClick={() => openDecisionModal(proposal, 'apply')}
                            leftIcon={<Play className="h-3.5 w-3.5" />}
                          >
                            Apply Approved Change
                          </Button>
                        )}

                        {isApplied && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => openDecisionModal(proposal, 'rollback')}
                            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                          >
                            Rollback Snapshot
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Target Files & Diff Details */}
                <div className="rounded-xl border border-seq-border bg-seq-canvas/70 p-3 space-y-2 text-xs">
                  <p className="text-seq-muted">
                    Target Files:{' '}
                    <span className="font-mono text-seq-accent">
                      {proposal.targetFiles.join(', ')}
                    </span>
                  </p>

                  {proposal.reviewNotes && (
                    <p className="text-seq-muted">
                      Owner Review Notes:{' '}
                      <span className="text-seq-text">{proposal.reviewNotes}</span>
                    </p>
                  )}

                  {proposal.sandboxOutput && (
                    <details>
                      <summary className="cursor-pointer font-medium text-seq-text select-none">
                        Sandbox Verification Output
                      </summary>
                      <pre className="mt-2 rounded bg-seq-surface p-2 font-mono text-[11px] text-seq-text overflow-x-auto max-h-40">
                        {proposal.sandboxOutput}
                      </pre>
                    </details>
                  )}

                  {proposal.proposedDiffs && (
                    <details>
                      <summary className="cursor-pointer font-medium text-seq-accent select-none">
                        Inspect Proposed Diffs & Snapshot Metadata
                      </summary>
                      <pre className="mt-2 rounded bg-seq-surface p-2 font-mono text-[11px] text-seq-text overflow-x-auto max-h-56">
                        {JSON.stringify(proposal.proposedDiffs, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-seq-muted">
                  <span>Created {new Date(proposal.createdAt).toLocaleString()}</span>
                  {proposal.reviewedAt && (
                    <span>Reviewed {new Date(proposal.reviewedAt).toLocaleString()}</span>
                  )}
                  {proposal.appliedAt && (
                    <span>Applied {new Date(proposal.appliedAt).toLocaleString()}</span>
                  )}
                  {proposal.rolledBackAt && (
                    <span>Rolled Back {new Date(proposal.rolledBackAt).toLocaleString()}</span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SelfDevInspectModal
        open={inspectOpen}
        isSubmitting={inspectMutation.isPending}
        onClose={() => setInspectOpen(false)}
        onSubmitInspect={async (payload) => {
          await inspectMutation.mutateAsync(payload);
        }}
      />

      <SelfDevOwnerDecisionModal
        proposal={decisionProposal}
        action={decisionAction}
        isSubmitting={ownerDecisionMutation.isPending}
        onClose={() => {
          setDecisionProposal(null);
          setDecisionAction(null);
        }}
        onConfirmAction={async (params) => {
          await ownerDecisionMutation.mutateAsync(params);
        }}
      />
    </div>
  );
};
