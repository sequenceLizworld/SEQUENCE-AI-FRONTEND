import { ProposalStatus } from './swe.types';

export interface SelfDevProposalRecord {
  id: string;
  createdById: string;
  reviewedById: string | null;
  title: string;
  rationale: string;
  targetFiles: string[];
  branchName: string;
  diffSummary: string;
  testReport: string | null;
  securityCheckNotes: string | null;
  status: ProposalStatus;
  reviewNotes: string | null;
  appliedAt: string | null;
  rolledBackAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    email: string;
    fullName: string;
  };
  reviewedBy?: {
    id: string;
    email: string;
    fullName: string;
  } | null;
}
