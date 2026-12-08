import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiSuccessResponse } from '@/types/api.types';
import type { AuthSessionPayload } from '@/types/auth.types';
import { normalizeApiError } from './apiError';
import { tokenStorage } from './tokenStorage';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Single-flight mutex so parallel 401 responses share one refresh-token rotation call
let activeRefreshPromise: Promise<string | null> | null = null;

async function performSingleFlightRefresh(): Promise<string | null> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const currentRefreshToken = tokenStorage.getRefreshToken();
    if (!currentRefreshToken) {
      tokenStorage.notifySessionExpired();
      return null;
    }

    try {
      const response = await axios.post<ApiSuccessResponse<AuthSessionPayload>>(
        `${env.apiBaseUrl}/auth/refresh`,
        { refreshToken: currentRefreshToken },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15_000,
        }
      );

      const newTokens = response.data.data.tokens;
      tokenStorage.setTokens(newTokens);
      return newTokens.accessToken;
    } catch {
      tokenStorage.notifySessionExpired();
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const isAuthRefreshCall = originalRequest?.url?.includes('/auth/refresh');
    const isLoginCall = originalRequest?.url?.includes('/auth/login');

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRefreshCall &&
      !isLoginCall
    ) {
      originalRequest._retry = true;
      const newAccessToken = await performSingleFlightRefresh();
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return httpClient(originalRequest);
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export async function unwrapData<T>(
  promise: Promise<{ data: ApiSuccessResponse<T> }>
): Promise<T> {
  const response = await promise;
  return response.data.data;
          }
