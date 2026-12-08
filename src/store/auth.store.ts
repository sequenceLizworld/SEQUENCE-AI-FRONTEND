import { create } from 'zustand';
import { authApi, type LoginRequest, type RegisterRequest } from '@/api/endpoints/auth.api';
import { tokenStorage } from '@/api/tokenStorage';
import type { UserProfile } from '@/types/auth.types';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  pendingRegistrationEmail: string | null;
  initializeAuth: () => Promise<void>;
  login: (payload: LoginRequest) => Promise<UserProfile>;
  register: (payload: RegisterRequest) => Promise<UserProfile>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  setUser: (user: UserProfile) => void;
  clearPendingRegistration: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  tokenStorage.registerSessionExpiredHandler(() => {
    set({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });
  });

  return {
    user: null,
    isAuthenticated: false,
    isInitializing: true,
    pendingRegistrationEmail: null,

    initializeAuth: async () => {
      const existingRefreshToken = tokenStorage.getRefreshToken();
      if (!existingRefreshToken) {
        set({ user: null, isAuthenticated: false, isInitializing: false });
        return;
      }

      try {
        const session = await authApi.refresh(existingRefreshToken);
        tokenStorage.setTokens(session.tokens);
        set({
          user: session.user,
          isAuthenticated: true,
          isInitializing: false,
        });
      } catch {
        tokenStorage.clearTokens();
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
      }
    },

    login: async (payload: LoginRequest) => {
      const session = await authApi.login(payload);
      tokenStorage.setTokens(session.tokens);
      set({
        user: session.user,
        isAuthenticated: true,
        isInitializing: false,
        pendingRegistrationEmail: null,
      });
      return session.user;
    },

    register: async (payload: RegisterRequest) => {
      const createdUser = await authApi.register(payload);
      set({
        pendingRegistrationEmail: createdUser.email,
      });
      return createdUser;
    },

    logout: async () => {
      try {
        if (get().isAuthenticated) {
          await authApi.logout();
        }
      } catch {
        // Always clear local session even if backend token already expired
      } finally {
        tokenStorage.clearTokens();
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
      }
    },

    logoutAll: async () => {
      try {
        if (get().isAuthenticated) {
          await authApi.logoutAll();
        }
      } finally {
        tokenStorage.clearTokens();
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
      }
    },

    setUser: (user: UserProfile) => {
      set({ user });
    },

    clearPendingRegistration: () => {
      set({ pendingRegistrationEmail: null });
    },
  };
});
