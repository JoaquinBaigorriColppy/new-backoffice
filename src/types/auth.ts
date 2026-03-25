export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_at: string;
  expires_in: number;
}

export interface UserProfile {
  id: number;
  name: string;
  username: string;
  email: string;
  colppy_user_id?: number;
}

export interface Permission {
  [module: string]: string[];
}

export type Environment = 'test' | 'staging' | 'produccion';

export interface AuthState {
  token: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
  env: Environment | null;
  authenticated: boolean;
  profile: UserProfile | null;
  permissions: Permission;
  selectedCompany: number;
}
