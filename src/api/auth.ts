import apiClient from './client';
import type { LoginCredentials, LoginResponse, UserProfile, Permission } from '../types/auth';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient.post<LoginResponse>('/auth/login', credentials),

  register: (data: {
    name: string;
    username: string;
    email: string;
    password: string;
    colppy_user_id?: number;
  }) => apiClient.post<UserProfile>('/auth/register', data),

  logout: () => apiClient.get('/auth/logout'),

  getProfile: () => apiClient.get<UserProfile>('/profile'),

  getPermissions: () => apiClient.get<Permission>('/profile/permissions'),

  updateProfile: (data: Partial<UserProfile> & { password?: string; password_confirmation?: string }) =>
    apiClient.put<UserProfile>('/profile', data),

  refreshToken: (refreshToken: string) =>
    apiClient.post<LoginResponse>('/auth/refresh', { refresh_token: refreshToken }),
};
