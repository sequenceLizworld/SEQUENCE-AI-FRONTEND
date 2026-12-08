import { describe, expect, it } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { normalizeApiError } from '@/api/apiError';

function makeAxiosError(status: number, data: unknown): AxiosError {
  const headers = new AxiosHeaders();
  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    { headers },
    {},
    {
      status,
      statusText: 'Error',
      headers,
      config: { headers },
      data,
    }
  );
}

describe('normalizeApiError', () => {
  it('parses structured SEQUENCE-AI-BACKEND error envelopes accurately', () => {
    const axiosErr = makeAxiosError(503, {
      success: false,
      error: {
        code: 'GITHUB_OAUTH_UNCONFIGURED',
        message: 'GitHub OAuth credentials are not configured on the server.',
        details: { missingEnv: ['GITHUB_CLIENT_ID'] },
      },
      requestId: 'req-abc-123',
    });

    const normalized = normalizeApiError(axiosErr);

    expect(normalized.status).toBe(503);
    expect(normalized.code).toBe('GITHUB_OAUTH_UNCONFIGURED');
    expect(normalized.message).toBe('GitHub OAuth credentials are not configured on the server.');
    expect(normalized.requestId).toBe('req-abc-123');
    expect(normalized.isProviderUnconfigured).toBe(true);
  });

  it('classifies 401 and 403 status codes cleanly', () => {
    const unauthorized = normalizeApiError(
      makeAxiosError(401, {
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Token expired' },
      })
    );
    expect(unauthorized.isUnauthorized).toBe(true);
    expect(unauthorized.isForbidden).toBe(false);

    const forbidden = normalizeApiError(
      makeAxiosError(403, {
        success: false,
        error: { code: 'FORBIDDEN', message: 'OWNER role required' },
      })
    );
    expect(forbidden.isForbidden).toBe(true);
    expect(forbidden.isUnauthorized).toBe(false);
  });

  it('handles generic JS Error instances without throwing', () => {
    const normalized = normalizeApiError(new Error('Socket hang up'));
    expect(normalized.status).toBe(0);
    expect(normalized.code).toBe('NETWORK_OR_CLIENT_ERROR');
    expect(normalized.message).toBe('Socket hang up');
  });
});
