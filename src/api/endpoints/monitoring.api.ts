import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type {
  CommandCentreMetrics,
  LivenessHealthResponse,
  ReadinessResponse,
} from '@/types/monitoring.types';

export const monitoringApi = {
  getHealth(): Promise<LivenessHealthResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<LivenessHealthResponse>>('/monitoring/health')
    );
  },

  getReadiness(): Promise<ReadinessResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ReadinessResponse>>('/monitoring/ready')
    );
  },

  getMetrics(): Promise<CommandCentreMetrics> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<CommandCentreMetrics>>('/monitoring/metrics')
    );
  },
};
