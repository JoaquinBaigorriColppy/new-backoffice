import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState, UserProfile, Permission, Environment } from '../types/auth';

interface AuthActions {
  setAuth: (params: {
    token: string;
    refreshToken: string;
    expiresAt: string;
    env: Environment;
    profile: UserProfile;
    permissions: Permission;
  }) => void;
  setProfile: (profile: UserProfile) => void;
  setSelectedCompany: (id: number) => void;
  setToken: (token: string, expiresAt: string, env: Environment) => void;
  logout: () => void;
  can: (module: string, permission: string) => boolean;
  isEnvironment: (env: Environment) => boolean;
}

const initialState: AuthState = {
  token: null,
  refreshToken: null,
  expiresAt: null,
  env: null,
  authenticated: false,
  profile: null,
  permissions: {},
  selectedCompany: 0,
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setAuth: ({ token, refreshToken, expiresAt, env, profile, permissions }) =>
        set({
          token,
          refreshToken,
          expiresAt,
          env,
          authenticated: true,
          profile,
          permissions,
        }),

      setProfile: (profile) => set({ profile }),

      setSelectedCompany: (selectedCompany) => set({ selectedCompany }),

      setToken: (token, expiresAt, env) => set({ token, expiresAt, env }),

      logout: () => set(initialState),

      can: (module: string, permission: string): boolean => {
        const { permissions } = get();
        return permissions[module]?.includes(permission) ?? false;
      },

      isEnvironment: (env: Environment): boolean => {
        return get().env === env;
      },
    }),
    {
      name: 'backoffice',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
        env: state.env,
        authenticated: state.authenticated,
        profile: state.profile,
        permissions: state.permissions,
        selectedCompany: state.selectedCompany,
      }),
    }
  )
);
