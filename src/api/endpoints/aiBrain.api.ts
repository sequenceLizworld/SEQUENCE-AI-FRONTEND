import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { BrainPlanRecord, BrainTaskRecord } from '@/types/brain.types';

export interface CreateBrainPlanRequest {
  goal: string;
  projectId?: string;
  autoExecuteSafeSteps?: boolean;
}

export const aiBrainApi = {
  createPlan(payload: CreateBrainPlanRequest): Promise<BrainPlanRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<BrainPlanRecord>>('/brain/plans', payload)
    );
  },

  listPlans(): Promise<BrainPlanRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<BrainPlanRecord[]>>('/brain/plans')
    );
  },

  getPlan(planId: string): Promise<BrainPlanRecord> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<BrainPlanRecord>>(
        `/brain/plans/${encodeURIComponent(planId)}`
      )
    );
  },

  executePlan(planId: string): Promise<BrainPlanRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<BrainPlanRecord>>(
        `/brain/plans/${encodeURIComponent(planId)}/execute`
      )
    );
  },

  approveTask(
    taskId: string,
    payload: { approved: boolean; notes?: string }
  ): Promise<BrainTaskRecord> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<BrainTaskRecord>>(
        `/brain/tasks/${encodeURIComponent(taskId)}/approve`,
        payload
      )
    );
  },
};
