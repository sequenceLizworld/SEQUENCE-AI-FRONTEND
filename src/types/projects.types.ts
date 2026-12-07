import { TaskStatus } from './brain.types';
import { AuditLogRecord } from './auth.types';

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';

export interface ProjectSummary {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  techStack: string[];
  status: ProjectStatus;
  repositoryUrl: string | null;
  defaultBranch: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  owner?: {
    id: string;
    email: string;
    fullName: string;
  };
  _count?: {
    files: number;
    tasks: number;
    codeChanges: number;
    testResults: number;
  };
}

export interface ProjectFileRecord {
  id: string;
  projectId: string;
  filePath: string;
  language: string;
  content?: string;
  contentHash: string;
  version: number;
  sizeBytes: number;
  updatedAt: string;
}

export interface DevelopmentTaskRecord {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  assigneeId: string | null;
  status: TaskStatus;
  priority: number;
  dependsOnIds: string[];
  progressPercent: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: {
    id: string;
    email: string;
    fullName: string;
  } | null;
}

export interface ProjectDetail extends ProjectSummary {
  files: ProjectFileRecord[];
  tasks: DevelopmentTaskRecord[];
  activityHistory: AuditLogRecord[];
}
