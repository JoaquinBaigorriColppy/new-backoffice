import apiClient from './client';

export interface CompanyListItem {
  idEmpresa: number;
  Nombre: string;
  razonSocial: string;
  activa: string;
  idPlan: number;
  plan: { idPlan: number; nombre: string } | null;
  fechaVencimiento: string;
  condicion_planes: number;
  idAdministradora: number | null;
  tipoPago: string;
}

export interface CompanyListResponse {
  empresas: {
    data: CompanyListItem[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
  };
}

export interface CompanyPlan {
  idPlan: number;
  nombre: string;
  tipo: string;
  precio: number;
  precio_siniva: number;
  precio_anual_siniva: number;
}

export interface CompanyPromo {
  id: number;
  company_id: number;
  is_temporal: number;
  discount_rate: number;
  promo_start_date: string;
  promo_end_date: string;
  promo_reason?: string;
  extra_data?: string;
  promo_stakeholder?: string;
  is_recovery_customer?: number;
  recovery_date?: string;
  is_retain_customer?: number;
  retention_date?: string;
  created_at: string;
}

export interface CompanyPago {
  idPago: number;
  idEmpresa: number;
  monto: number;
  fechaPago: string;
  tipoPago?: string;
  notas?: string;
}

export interface CompanyMrrCalculo {
  id: number;
  idEmpresa: number;
  mrr: number;
  fecha: string;
}

export interface CompanyDetails {
  idEmpresa: number;
  nombre: string;
  razonSocial: string;
  activa: number;
  activaLabel: string;
  idPlan: number;
  plan: CompanyPlan | null;
  fechaVencimiento: string;
  tipoPago: number;
  tipoPagoLabel: string;
  fechaAlta: string;
  idAdministradora: number | null;
  estrategiaPricing: number;
  flag_diario: boolean;
  mailCompanyReporting: boolean;
  condicion_cta_cte: boolean;
  marcaBlanca: boolean;
  wsafip_delegation_status: boolean;
  descuento: number;
  condicion_planes: number;
  pago: CompanyPago[];
  promo: CompanyPromo[];
  billing: Record<string, unknown> | null;
}

export const companyApi = {
  list: (search = '', page = 1, limit = 10) =>
    apiClient.get<CompanyListResponse>('/company', { params: { search, page, limit } }),

  details: (id: number) =>
    apiClient.get<CompanyDetails>(`/company/${id}`),

  update: (id: number, data: Partial<{
    activa: number;
    tipoPago: number;
    fechaVencimiento: string;
    flag_diario: boolean;
    mailCompanyReporting: boolean;
    condicion_cta_cte: boolean;
    marcaBlanca: boolean;
    wsafip_delegation_status: boolean;
    idPlan: number;
    descuento: number;
  }>) =>
    apiClient.put<{ updated: number }>(`/company/${id}`, data),

  deactivate: (id: number, data: {
    deactivation_reason: string;
    action_plan?: string;
    involved_areas?: string[];
    buy_other_system?: boolean;
    system_name?: string;
    early_deactivation?: boolean;
    declined_first_payment?: boolean;
    immediate_deactivation?: boolean;
  }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/deactivate`, data),

  bonusCS: (id: number, data: {
    is_temporal?: boolean;
    discount_rate: number;
    promo_start_date: string;
    promo_end_date: string;
    extra_data?: string;
    promo_stakeholder?: string;
    is_recovery_customer?: boolean;
    recovery_date?: string | null;
    is_retain_customer?: boolean;
    retention_date?: string | null;
  }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/bonus-cs`, data),

  bonusSales: (id: number, data: {
    is_temporal?: boolean;
    discount_rate: number;
    promo_start_date: string;
    promo_end_date: string;
    promo_reason?: string;
    promo_stakeholder?: string;
  }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/bonus-sales`, data),

  bonusCompany: (id: number, data: {
    discount_rate: number;
    promo_end_date: string;
    promo_reason?: string;
  }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/bonus-company`, data),

  managedConversion: (id: number, data: {
    convert_reason?: string;
    immediate_conversion?: boolean;
    convert_at?: string;
  }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/managed-conversion`, data),

  cambioPlan: (data: {
    idEmpresa: number;
    idPlan: number;
    cambioInstantaneo?: boolean;
    fechaCambio?: string;
  }) =>
    apiClient.post<{ success: boolean }>('/company/cambio-plan', data),

  getAllPlans: () =>
    apiClient.get<CompanyPlan[]>('/company/plans'),

  getPlansForStrategy: (estrategia: number) =>
    apiClient.get<CompanyPlan[]>(`/company/plans/strategy/${estrategia}`),

  getMrrCalculo: (id: number) =>
    apiClient.get<CompanyMrrCalculo[]>(`/company/${id}/mrr-calculo`),

  createMrrCalculo: (id: number, data: { mrr: number; fecha: string }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/mrr-calculo`, data),

  updateMrrCalculo: (id: number, data: { mrr: number; fecha: string }) =>
    apiClient.put<{ success: boolean }>(`/company/${id}/mrr-calculo`, data),

  createPago: (id: number, data: { monto: number; fechaPago: string; tipoPago?: string; notas?: string }) =>
    apiClient.post<{ success: boolean }>(`/company/${id}/pago`, data),

  updatePago: (idPago: number, data: { monto?: number; fechaPago?: string; tipoPago?: string; notas?: string }) =>
    apiClient.put<{ success: boolean }>(`/company/pago/${idPago}`, data),

  getAdministrators: (id: number) =>
    apiClient.get<{ userId: number; nombreUsuario: string; email: string }[]>(`/company/${id}/administrators`),

  getCompanyAdmin: (id: number) =>
    apiClient.get<{ count: number; companies: unknown[] }>(`/company/${id}/admin-count`),

  findCompany: (id: number) =>
    apiClient.get<{ idEmpresa: number; nombre: string; activa: number; activaLabel: string; isContador: number }>(`/company/${id}/find`),
};
