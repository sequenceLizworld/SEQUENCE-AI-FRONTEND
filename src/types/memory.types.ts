export type MemoryCategory =
  | 'CONVERSATION_SUMMARY'
  | 'PREFERENCE'
  | 'PROJECT_CONTEXT'
  | 'DECISION'
  | 'TASK_OUTCOME'
  | 'SYSTEM_KNOWLEDGE'
  | 'APPROVED_INSTRUCTION';

export interface MemoryRecord {
  id: string;
  userId: string;
  projectId: string | null;
  category: MemoryCategory;
  title: string;
  content: string;
  tags: string[];
  importance: number;
  isPinned: boolean;
  expiresAt: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}
