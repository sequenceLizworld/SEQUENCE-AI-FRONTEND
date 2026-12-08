import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { httpClient, setAccessTokenMemory } from '@/api/httpClient';
import { useAuthStore } from '@/store/auth.store';

describe('httpClient single-flight 401 token refresh', () => {
  beforeEach(() => {
    setAccessTokenMemory(null);
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'owner@sequence.ai',
        fullName: 'Platform Owner',
        role: 'OWNER',
        isApproved: true,
        isSuspended: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      isAuthenticated: true,
      isInitializing: false,
    });
  });

  it('attaches Bearer token from in-memory store and deduplicates concurrent 401 refreshes', async () => {
    setAccessTokenMemory('expired-access-token');
    let refreshCalls = 0;

    const customAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      const url = config.url ?? '';

      if (url.endsWith('/auth/refresh')) {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            success: true,
            data: {
              accessToken: 'fresh-access-token',
              expiresIn: '15m',
            },
          },
        };
      }

      const authHeader = String(config.headers?.Authorization ?? '');
      if (authHeader === 'Bearer expired-access-token') {
        const err = Object.assign(new Error('Expired'), {
          isAxiosError: true,
          config,
          response: {
            status: 401,
            statusText: 'Unauthorized',
            headers: {},
            config,
            data: {
              success: false,
              error: { code: 'UNAUTHORIZED', message: 'Access token expired' },
            },
          },
        });
        throw err;
      }

      expect(authHeader).toBe('Bearer fresh-access-token');
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { success: true, data: { ok: true, path: url } },
      };
    };

    httpClient.defaults.adapter = customAdapter;

    const [resA, resB] = await Promise.all([
      httpClient.get('/projects'),
      httpClient.get('/memories'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(resA.data).toEqual({ success: true, data: { ok: true, path: '/projects' } });
    expect(resB.data).toEqual({ success: true, data: { ok: true, path: '/memories' } });
  });

  it('clears auth state cleanly if refresh token is also expired/revoked', async () => {
    setAccessTokenMemory('expired-access-token');
    const clearSpy = vi.spyOn(useAuthStore.getState(), 'clearSession');

    const failingAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      throw Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        config,
        response: {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
          data: {
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Session expired' },
          },
        },
      });
    };

    httpClient.defaults.adapter = failingAdapter;

    await expect(httpClient.get('/projects')).rejects.toThrow();
    expect(clearSpy).toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
