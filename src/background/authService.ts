import type { AuthState, AuthApiResponse, User } from '../shared/types/auth';
import { AUTH_STORAGE_KEY } from '../shared/types/auth';
import { API_URL } from '../shared/constants/api';

/**
 * Get Google OAuth token using Chrome's identity API
 */
async function getGoogleToken(interactive: boolean = true): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive }, (token) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message || 'Failed to get Google token'));
        return;
      }
      if (!token) {
        reject(new Error('No token returned from Google'));
        return;
      }
      resolve(token);
    });
  });
}

/**
 * Remove cached Google token (for logout or token refresh)
 */
async function removeCachedGoogleToken(): Promise<void> {
  return new Promise((resolve) => {
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (token) {
        chrome.identity.removeCachedAuthToken({ token }, () => {
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
}

/**
 * Exchange Google token for app JWT via backend
 */
async function exchangeForAppToken(googleToken: string): Promise<AuthApiResponse> {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token: googleToken }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Authentication failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Store auth state in chrome.storage.local
 */
async function storeAuthState(authState: AuthState): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [AUTH_STORAGE_KEY]: authState }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

/**
 * Get stored auth state from chrome.storage.local
 */
async function getStoredAuthState(): Promise<AuthState | null> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([AUTH_STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(result[AUTH_STORAGE_KEY] || null);
    });
  });
}

/**
 * Clear stored auth state
 */
async function clearAuthState(): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.remove([AUTH_STORAGE_KEY], () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

/**
 * Check if auth state is expired or about to expire (within 5 minutes)
 */
function isAuthExpired(authState: AuthState): boolean {
  const bufferMs = 5 * 60 * 1000; // 5 minutes buffer
  return Date.now() >= authState.expiresAt - bufferMs;
}

/**
 * Sign in with Google OAuth
 * 1. Get Google token from Chrome identity API
 * 2. Exchange for app JWT via backend
 * 3. Store auth state locally
 */
export async function signIn(): Promise<AuthState> {
  // Get Google token (will show consent screen if first time)
  const googleToken = await getGoogleToken(true);

  // Exchange for app JWT
  const authResponse = await exchangeForAppToken(googleToken);

  // Create auth state
  const authState: AuthState = {
    jwt: authResponse.jwt,
    expiresAt: Date.now() + authResponse.expiresIn * 1000,
    user: authResponse.user,
  };

  // Store in chrome.storage
  await storeAuthState(authState);

  return authState;
}

/**
 * Sign out
 * 1. Remove cached Google token
 * 2. Clear stored auth state
 */
export async function signOut(): Promise<void> {
  await removeCachedGoogleToken();
  await clearAuthState();
}

/**
 * Get current auth state
 * Returns null if not authenticated or if token is expired
 */
export async function getAuthState(): Promise<AuthState | null> {
  const authState = await getStoredAuthState();

  if (!authState) {
    return null;
  }

  // Check if expired
  if (isAuthExpired(authState)) {
    // Try to silently refresh
    try {
      return await refreshAuth();
    } catch {
      // If refresh fails, clear state and return null
      await clearAuthState();
      return null;
    }
  }

  return authState;
}

/**
 * Refresh auth by getting a new Google token and exchanging for a new JWT
 */
export async function refreshAuth(): Promise<AuthState> {
  // Remove old cached token
  await removeCachedGoogleToken();

  // Get new Google token (non-interactive, will fail if user needs to re-auth)
  const googleToken = await getGoogleToken(false);

  // Exchange for new app JWT
  const authResponse = await exchangeForAppToken(googleToken);

  // Create new auth state
  const authState: AuthState = {
    jwt: authResponse.jwt,
    expiresAt: Date.now() + authResponse.expiresIn * 1000,
    user: authResponse.user,
  };

  // Store new state
  await storeAuthState(authState);

  return authState;
}

/**
 * Get the current JWT token for API calls
 * Returns null if not authenticated
 * Will attempt to refresh if expired
 */
export async function getJwt(): Promise<string | null> {
  const authState = await getAuthState();
  return authState?.jwt || null;
}

/**
 * Get the current user
 * Returns null if not authenticated
 */
export async function getCurrentUser(): Promise<User | null> {
  const authState = await getAuthState();
  return authState?.user || null;
}

export const authService = {
  signIn,
  signOut,
  getAuthState,
  refreshAuth,
  getJwt,
  getCurrentUser,
};
