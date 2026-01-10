import { create } from 'zustand';
import type { AuthState, User, AuthResponse } from '../shared/types/auth';

interface AuthStore {
  // Auth state
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  error: string | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAuthState: (authState: AuthState | null) => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

/**
 * Send message to background service worker
 */
async function sendAuthMessage(type: string): Promise<AuthResponse> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type }, (response: AuthResponse) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

export const useAuthStore = create<AuthStore>((set) => ({
  // Initial state
  isAuthenticated: false,
  isLoading: true, // Start as loading to check auth on init
  user: null,
  error: null,

  // Setters
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  setAuthState: (authState) => {
    if (authState) {
      set({
        isAuthenticated: true,
        user: authState.user,
        error: null,
      });
    } else {
      set({
        isAuthenticated: false,
        user: null,
      });
    }
  },

  // Login action
  login: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await sendAuthMessage('AUTH_LOGIN');

      if (response.type === 'AUTH_ERROR') {
        set({
          isLoading: false,
          error: response.error,
          isAuthenticated: false,
          user: null,
        });
        return;
      }

      if (response.type === 'AUTH_LOGIN_RESPONSE' && response.success) {
        set({
          isLoading: false,
          isAuthenticated: true,
          user: response.data.user,
          error: null,
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
        isAuthenticated: false,
        user: null,
      });
    }
  },

  // Logout action
  logout: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await sendAuthMessage('AUTH_LOGOUT');

      if (response.type === 'AUTH_ERROR') {
        set({
          isLoading: false,
          error: response.error,
        });
        return;
      }

      set({
        isLoading: false,
        isAuthenticated: false,
        user: null,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Logout failed',
      });
    }
  },

  // Check auth state on init
  checkAuth: async () => {
    set({ isLoading: true });

    try {
      const response = await sendAuthMessage('AUTH_GET_STATE');

      if (response.type === 'AUTH_ERROR') {
        set({
          isLoading: false,
          isAuthenticated: false,
          user: null,
        });
        return;
      }

      if (response.type === 'AUTH_STATE_RESPONSE') {
        if (response.data) {
          set({
            isLoading: false,
            isAuthenticated: true,
            user: response.data.user,
          });
        } else {
          set({
            isLoading: false,
            isAuthenticated: false,
            user: null,
          });
        }
      }
    } catch (error) {
      set({
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
    }
  },
}));
