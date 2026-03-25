import apiClient from './client';

// ─── Backoffice Users ─────────────────────────────────────────────────────────
export interface BackofficeUser {
  id: number;
  name: string;
  username: string;
  email: string;
  colppy_user_id: number;
  rolename: string | null;
  roles: number[];
}

export interface Role {
  id: number;
  name: string;
}

export const backofficeUserApi = {
  list: (search = '', page = 1, limit = 10) =>
    apiClient.get<{ data: BackofficeUser[]; current_page: number; last_page: number; total: number }>(
      '/user', { params: { search, page, limit } },
    ),
  getRoles: () => apiClient.get<Role[]>('/user/register/roles'),
  create: (data: Omit<BackofficeUser, 'id' | 'rolename'> & { password: string }) =>
    apiClient.post('/user/register', data),
  update: (id: number, data: Partial<BackofficeUser> & { password?: string }) =>
    apiClient.put(`/user/${id}/update`, data),
  delete: (id: number) => apiClient.delete(`/user/${id}/delete`),
};

// ─── Colppy Users ─────────────────────────────────────────────────────────────
export interface ColppyUser {
  id: number;
  userId: number;
  nombreUsuario: string;
  idUsuario: string;
  IdEmpresa: number;
  estado_id: string;
  Nombre: string;
  Plan: string;
  idUltimaEmpresa: number;
  usa_wizard: boolean;
  passwordExpirada: boolean;
  telefono: string;
}

export const colppyUserApi = {
  list: (search = '', page = 1, limit = 10) =>
    apiClient.get<{ data: ColppyUser[]; current_page: number; last_page: number; total: number }>(
      '/colppy-user', { params: { search, page, limit } },
    ),
  resetPassword: (userIds: number[]) =>
    apiClient.post<{ result: number }>('/colppy-user/reset-password', { userIds }),
  updateUser: (data: Partial<ColppyUser> & { id: number }) =>
    apiClient.put('/colppy-user/save-user-data', data),
  companiesByUser: (userId: number) =>
    apiClient.get<{ empresas: { IdEmpresa: number; Nombre: string }[] }>(
      `/colppy-user/companies-by-user/${userId}`,
    ),
};
