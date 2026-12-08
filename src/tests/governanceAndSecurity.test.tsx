import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SelfDevOwnerDecisionModal } from '@/modules/self-dev/SelfDevOwnerDecisionModal';
import { GitHubConnectionsPanel } from '@/modules/github/GitHubConnectionsPanel';
import type { SelfDevProposalRecord } from '@/types/selfDev.types';

const sampleProposal: SelfDevProposalRecord = {
  id: 'prop-001',
  title: 'Harden AI rate limiter',
  rationale: 'Prevent burst token exhaustion on chat route',
  targetFiles: ['src/modules/ai-engine/aiEngine.routes.ts'],
  proposedDiffs: null,
  riskLevel: 'MEDIUM',
  sandboxPassed: true,
  sandboxOutput: 'Syntax check passed',
  status: 'APPROVED',
  reviewNotes: 'Reviewed and verified',
  reviewedAt: new Date().toISOString(),
  appliedAt: null,
  rolledBackAt: null,
  createdAt: new Date().toISOString(),
};

describe('Governance & Credential Security Safeguards', () => {
  it('blocks Self-Dev apply action until OWNER explicitly checks confirmOwnerExecution acknowledgment', () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);

    render(
      <SelfDevOwnerDecisionModal
        proposal={sampleProposal}
        action="apply"
        isSubmitting={false}
        onClose={() => {}}
        onConfirmAction={onConfirm}
      />
    );

    const confirmButton = screen.getByRole('button', { name: /Confirm & Apply Changes/i });
    expect(confirmButton).toBeDisabled();

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(confirmButton).not.toBeDisabled();

    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledWith({
      proposalId: 'prop-001',
      action: 'apply',
      reviewNotes: undefined,
    });
  });

  it('clears GitHub PAT input immediately on submit and never stores token in browser storage', async () => {
    const onConnectToken = vi.fn().mockResolvedValue(undefined);

    render(
      <GitHubConnectionsPanel
        connections={[]}
        selectedConnectionId=""
        projects={[]}
        isConnectingToken={false}
        isStartingOAuth={false}
        isSyncing={false}
        isDisconnectingId={null}
        onSelectConnection={() => {}}
        onConnectToken={onConnectToken}
        onStartOAuth={() => {}}
        onSyncRepos={() => {}}
        onDisconnect={() => {}}
      />
    );

    const input = screen.getByPlaceholderText(/ghp_\.\.\./i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'ghp_superSecretTokenValue12345' } });
    expect(input.value).toBe('ghp_superSecretTokenValue12345');

    const submitBtn = screen.getByRole('button', { name: /Save Encrypted Token/i });
    fireEvent.click(submitBtn);

    expect(input.value).toBe('');
    expect(onConnectToken).toHaveBeenCalledWith('ghp_superSecretTokenValue12345');
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
