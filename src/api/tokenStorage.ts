import type { AuthTokens } from '@/types/auth.types';

const REFRESH_TOKEN_KEY = 'sequence_ai_refresh_token';

let inMemoryAccessToken: string | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

export const tokenStorage = {
  getAccessToken(): string | null {
    return inMemoryAccessToken;
  },

  setAccessToken(token: string | null): void {
    inMemoryAccessToken = token;
  },

  getRefreshToken(): string | null {
    try {
      return window.sessionStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setTokens(tokens: AuthTokens): void {
    inMemoryAccessToken = tokens.accessToken;
    try {
      window.sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } catch {
      // Ignore storage quota/privacy restrictions
    }
  },

  clearTokens(): void {
    inMemoryAccessToken = null;
    try {
      window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  registerSessionExpiredHandler(cb: () => void): void {
    onSessionExpiredCallback = cb;
  },

  notifySessionExpired(): void {
    this.clearTokens();
    if (onSessionExpiredCallback) {
      onSessionExpiredCallback();
    }
  },
};
