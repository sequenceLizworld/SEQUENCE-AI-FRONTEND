import axios from 'axios';
import type { ApiErrorResponse, ApiValidationIssue } from '@/types/api.types';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly requestId?: string;
  public readonly details?: ApiValidationIssue[];

  constructor(params: {
    statusCode: number;
    code: string;
    message: string;
    requestId?: string;
    details?: ApiValidationIssue[];
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.requestId = params.requestId;
    this.details = params.details;
  }

  public isUnconfiguredProvider(): boolean {
    return (
      this.statusCode === 503 &&
      (this.code === 'AI_PROVIDER_UNCONFIGURED' ||
        this.code === 'GITHUB_OAUTH_UNCONFIGURED' ||
        this.code === 'PAYMENT_PROVIDER_UNCONFIGURED')
    );
  }
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status ?? 0;
    const payload = error.response?.data as Partial<ApiErrorResponse> | undefined;

    if (payload && payload.error && typeof payload.error.message === 'string') {
      return new ApiClientError({
        statusCode,
        code: payload.error.code || `HTTP_${statusCode}`,
        message: payload.error.message,
        requestId: payload.requestId,
        details: payload.error.details,
      });
    }

    if (statusCode === 0) {
      return new ApiClientError({
        statusCode: 0,
        code: 'NETWORK_ERROR',
        message: 'Unable to reach SEQUENCE AI backend server. Verify backend availability and CORS settings.',
      });
    }

    return new ApiClientError({
      statusCode,
      code: `HTTP_${statusCode}`,
      message: error.message || 'Backend request failed.',
    });
  }

  if (error instanceof Error) {
    return new ApiClientError({
      statusCode: 500,
      code: 'CLIENT_ERROR',
      message: error.message,
    });
  }

  return new ApiClientError({
    statusCode: 500,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  });
          }
