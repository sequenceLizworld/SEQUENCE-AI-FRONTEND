import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { ActiveSessionRecord, UserProfile } from '@/types/auth.types';

export interface UpdateProfileRequest {
  fullName?: string;
  preferences?: Record<string, unknown>;
}

export const usersApi = {
  getProfile(): Promise<UserProfile> {
    return unwrapData(httpClient.get<ApiSuccessResponse<UserProfile>>('/users/profile'));
  },

  updateProfile(payload: UpdateProfileRequest): Promise<UserProfile> {
    return unwrapData(
      httpClient.patch<ApiSuccessResponse<UserProfile>>('/users/profile', payload)
    );
  },

  listSessions(): Promise<ActiveSessionRecord[]> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<ActiveSessionRecord[]>>('/users/sessions')
    );
  },

  revokeSession(sessionId: string): Promise<{ revoked: boolean }> {
    return unwrapData(
      httpClient.delete<ApiSuccessResponse<{ revoked: boolean }>>(
        `/users/sessions/${encodeURIComponent(sessionId)}`
      )
    );
  },
};
