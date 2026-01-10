// User information from Google OAuth
export interface User {
  id: string;
  googleId: string;
  email: string;
  name: string;
  picture?: string;
}

// Auth state stored in chrome.storage.local
export interface AuthState {
  jwt: string;
  expiresAt: number;
  user: User;
}

// Auth request types
export interface AuthLoginRequest {
  type: 'AUTH_LOGIN';
}

export interface AuthLogoutRequest {
  type: 'AUTH_LOGOUT';
}

export interface AuthGetStateRequest {
  type: 'AUTH_GET_STATE';
}

export interface AuthRefreshRequest {
  type: 'AUTH_REFRESH';
}

export type AuthRequest =
  | AuthLoginRequest
  | AuthLogoutRequest
  | AuthGetStateRequest
  | AuthRefreshRequest;

// Auth response types
export interface AuthLoginResponse {
  type: 'AUTH_LOGIN_RESPONSE';
  success: true;
  data: AuthState;
}

export interface AuthLogoutResponse {
  type: 'AUTH_LOGOUT_RESPONSE';
  success: true;
}

export interface AuthStateResponse {
  type: 'AUTH_STATE_RESPONSE';
  data: AuthState | null;
}

export interface AuthErrorResponse {
  type: 'AUTH_ERROR';
  error: string;
}

export type AuthResponse =
  | AuthLoginResponse
  | AuthLogoutResponse
  | AuthStateResponse
  | AuthErrorResponse;

// API response from backend /auth/google endpoint
export interface AuthApiResponse {
  jwt: string;
  expiresIn: number;
  user: User;
}

// Storage key for auth state
export const AUTH_STORAGE_KEY = 'bookmate_auth';
