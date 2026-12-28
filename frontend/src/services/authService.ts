import { fetchApi } from './api';
import type { UserRole } from '../context/AppContext';

export interface AuthUserDto {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  department?: string;
}

export interface AuthSessionResponse {
  message: string;
  user: AuthUserDto;
  accessToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role?: UserRole;
  department?: string;
}

export const AUTH_TOKEN_KEY = 'smart_hr_token';
export const AUTH_USER_KEY = 'smart_hr_user';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSessionResponse> {
    return fetchApi<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async register(payload: RegisterPayload): Promise<AuthSessionResponse> {
    return fetchApi<AuthSessionResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getProfile(): Promise<{ id?: string; sub?: string; email: string; role: UserRole }> {
    return fetchApi('/auth/profile');
  },

  async lookupUserByEmail(email: string): Promise<any | null> {
    return fetchApi(`/users/${encodeURIComponent(email)}`);
  },

  saveSession(accessToken: string, user: AuthUserDto): void {
    localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  },

  clearSession(): void {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  },

  getStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },

  getStoredUser(): AuthUserDto | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUserDto;
    } catch {
      return null;
    }
  },
};
