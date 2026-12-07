export type TaskStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface BrainTaskRecord {
  id: string;
  planId: string;
  stepOrder: number;
  title: string;
  description: string;
  serviceTarget: string;
  dependsOnTaskIds: string[];
  status: TaskStatus;
  requiresApproval: boolean;
  inputPayload: Record<string, unknown> | null;
  outputPayload: Record<string, unknown> | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface BrainPlanRecord {
  id: string;
  userId: string;
  projectId: string | null;
  goal: string;
  reasoningSummary: string | null;
  status: TaskStatus;
  requiresApproval: boolean;
  resultSummary: string | null;
  createdAt: string;
  updatedAt: string;
  tasks: BrainTaskRecord[];
}
