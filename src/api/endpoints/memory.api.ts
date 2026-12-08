import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse, PaginatedResult } from '@/types/api.types';
import type { MemoryCategory, MemoryRecord } from '@/types/memory.types';

export interface CreateMemoryRequest {
  projectId?: string;
  category: MemoryCategory;
  title: string;
  content: string;
  tags?: string[];
  importance?: number;
  isPinned?: boolean;
  retentionDays?: number;
}

export interface UpdateMemoryRequest {
  title?: string;
  content?: string;
  tags?: string[];
  importance?: number;
  isPinned?: boolean;
  retentionDays?: number | null;
}

export const memoryApi = {
  create(payload: CreateMemoryRequest): Promise<MemoryRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<MemoryRecord>>('/memory', payload)
    );
  },

  list(params?: {
    page?: number;
    limit?: number;
    category?: MemoryCategory;
    projectId?: string;
  }): Promise<PaginatedResult<MemoryRecord>> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<PaginatedResult<MemoryRecord>>>('/memory', {
        params,
      })
    );
  },

  search(params: {
    q: string;
    category?: MemoryCategory;
    projectId?: string;
  }): Promise<MemoryRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<MemoryRecord[]>>('/memory/search', {
        params,
      })
    );
  },

  update(memoryId: string, payload: UpdateMemoryRequest): Promise<MemoryRecord> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<MemoryRecord>>(
        `/memory/${encodeURIComponent(memoryId)}`,
        payload
      )
    );
  },

  remove(memoryId: string): Promise<{ deleted: boolean }> {
    return unwrapData(
      httpClient.delete<ApiSuccessResponse<{ deleted: boolean }>>(
        `/memory/${encodeURIComponent(memoryId)}`
      )
    );
  },
};
