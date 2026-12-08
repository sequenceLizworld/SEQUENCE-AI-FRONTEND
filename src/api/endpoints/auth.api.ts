import { httpClient, unwrapData } from '@/api/httpClient';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { AuthSessionPayload, UserProfile } from '@/types/auth.types';

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface BootstrapStatusResponse {
  ownerExists: boolean;
  claimAvailable: boolean;
}

export interface ClaimOwnerRequest {
  fullName: string;
  email: string;
  password: string;
  bootstrapSecret: string;
}

export const authApi = {
  register(payload: RegisterRequest): Promise<UserProfile> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<UserProfile>>('/auth/register', payload)
    );
  },

  login(payload: LoginRequest): Promise<AuthSessionPayload> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<AuthSessionPayload>>('/auth/login', payload)
    );
  },

  refresh(refreshToken: string): Promise<AuthSessionPayload> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<AuthSessionPayload>>('/auth/refresh', {
        refreshToken,
      })
    );
  },

  logout(): Promise<{ loggedOut: boolean }> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<{ loggedOut: boolean }>>('/auth/logout')
    );
  },

  logoutAll(): Promise<{ revokedCount: number }> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<{ revokedCount: number }>>('/auth/logout-all')
    );
  },

  me(): Promise<UserProfile> {
    return unwrapData(httpClient.get<ApiSuccessResponse<UserProfile>>('/auth/me'));
  },

  changePassword(payload: ChangePasswordRequest): Promise<{ passwordChanged: boolean }> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<{ passwordChanged: boolean }>>(
        '/auth/change-password',
        payload
      )
    );
  },

  getBootstrapStatus(): Promise<BootstrapStatusResponse> {
    return unwrapData(
      httpClient.get<ApiSuccessResponse<BootstrapStatusResponse>>('/auth/bootstrap-status')
    );
  },

  claimOwner(payload: ClaimOwnerRequest): Promise<AuthSessionPayload> {
    return unwrapData(
      httpClient.post<ApiSuccessResponse<AuthSessionPayload>>('/auth/claim-owner', payload)
    );
  },
};
