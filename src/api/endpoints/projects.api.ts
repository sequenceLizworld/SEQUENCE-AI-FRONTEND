import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { TaskStatus } from '@/types/brain.types';
import type {
  DevelopmentTaskRecord,
  ProjectDetail,
  ProjectFileRecord,
  ProjectStatus,
  ProjectSummary,
} from '@/types/projects.types';

export interface CreateProjectRequest {
  name: string;
  description?: string;
  techStack?: string[];
  repositoryUrl?: string;
  defaultBranch?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  techStack?: string[];
  status?: ProjectStatus;
  repositoryUrl?: string | null;
  defaultBranch?: string;
  metadata?: Record<string, unknown>;
}

export const projectsApi = {
  create(payload: CreateProjectRequest): Promise<ProjectSummary> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<ProjectSummary>>('/projects', payload)
    );
  },

  list(): Promise<ProjectSummary[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ProjectSummary[]>>('/projects')
    );
  },

  getById(projectId: string): Promise<ProjectDetail> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ProjectDetail>>(
        `/projects/${encodeURIComponent(projectId)}`
      )
    );
  },

  update(projectId: string, payload: UpdateProjectRequest): Promise<ProjectSummary> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<ProjectSummary>>(
        `/projects/${encodeURIComponent(projectId)}`,
        payload
      )
    );
  },

  remove(projectId: string, force = false): Promise<{ deleted: boolean }> {
    return unwrapData(
      httpClient.delete<ApiSuccessResponse<{ deleted: boolean }>>(
        `/projects/${encodeURIComponent(projectId)}`,
        { params: force ? { force: 'true' } : undefined }
      )
    );
  },

  upsertFile(
    projectId: string,
    payload: { filePath: string; content: string; language?: string }
  ): Promise<ProjectFileRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<ProjectFileRecord>>(
        `/projects/${encodeURIComponent(projectId)}/files`,
        payload
      )
    );
  },

  listFiles(projectId: string): Promise<ProjectFileRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ProjectFileRecord[]>>(
        `/projects/${encodeURIComponent(projectId)}/files`
      )
    );
  },

  createTask(
    projectId: string,
    payload: {
      title: string;
      description?: string;
      priority?: number;
      dependsOnIds?: string[];
      dueDate?: string;
    }
  ): Promise<DevelopmentTaskRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<DevelopmentTaskRecord>>(
        `/projects/${encodeURIComponent(projectId)}/tasks`,
        payload
      )
    );
  },

  updateTask(
    projectId: string,
    taskId: string,
    payload: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: number;
      progressPercent?: number;
    }
  ): Promise<DevelopmentTaskRecord> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<DevelopmentTaskRecord>>(
        `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
        payload
      )
    );
  },
};
