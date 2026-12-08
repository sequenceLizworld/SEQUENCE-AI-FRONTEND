import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { SelfDevProposalRecord } from '@/types/selfDev.types';

export interface InspectSelfDevRequest {
  title: string;
  rationale: string;
  targetFiles: string[];
  proposedModifications?: Array<{
    filePath: string;
    proposedContent: string;
  }>;
  runSandboxVerification?: boolean;
}

export const selfDevApi = {
  inspect(payload: InspectSelfDevRequest): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SelfDevProposalRecord>>('/self-dev/inspect', payload)
    );
  },

  listProposals(): Promise<SelfDevProposalRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<SelfDevProposalRecord[]>>('/self-dev/proposals')
    );
  },

  getProposal(proposalId: string): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<SelfDevProposalRecord>>(
        `/self-dev/proposals/${encodeURIComponent(proposalId)}`
      )
    );
  },

  approveProposal(proposalId: string, reviewNotes?: string): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SelfDevProposalRecord>>(
        `/self-dev/proposals/${encodeURIComponent(proposalId)}/approve`,
        { reviewNotes }
      )
    );
  },

  rejectProposal(proposalId: string, reviewNotes: string): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SelfDevProposalRecord>>(
        `/self-dev/proposals/${encodeURIComponent(proposalId)}/reject`,
        { reviewNotes }
      )
    );
  },

  applyProposal(proposalId: string): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SelfDevProposalRecord>>(
        `/self-dev/proposals/${encodeURIComponent(proposalId)}/apply`,
        { confirmOwnerExecution: true }
      )
    );
  },

  rollbackProposal(proposalId: string): Promise<SelfDevProposalRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<SelfDevProposalRecord>>(
        `/self-dev/proposals/${encodeURIComponent(proposalId)}/rollback`
      )
    );
  },
};
