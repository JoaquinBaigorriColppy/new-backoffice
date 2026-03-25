import apiClient from './client';

export interface PricingStrategy {
  id: number;
  estrategia: number;
  porcentaje_aumento: number;
  vigencia_desde: string;
}

export interface PricingPlan {
  idPlan: number;
  nombre: string;
  tipo: string;
  precio: number;
  precio_siniva: number;
  precio_anual: number;
  precio_anual_siniva: number;
  estrategiaPricing: number;
}

export interface PricingSegment {
  id: number;
  estrategia_id: number;
  fecha_desde: string;
  fecha_hasta: string;
  fecha_aplicacion: string;
}

export const pricingApi = {
  vigente: () =>
    apiClient.get<{ estrategia: PricingStrategy | null }>('/pricing/vigente'),

  listPlanes: (estrategia: number) =>
    apiClient.get<{ response: { estrategia: PricingStrategy; planes: PricingPlan[] } }>(
      `/pricing/strategy/${estrategia}/planes`,
    ),

  showStrategy: (estrategia: number) =>
    apiClient.get<{ estrategia: PricingStrategy; segmentos: PricingSegment[] }>(
      `/pricing/strategy/${estrategia}/show`,
    ),

  getSegments: (estrategia: number) =>
    apiClient.get<PricingSegment[]>(`/pricing/strategy/${estrategia}/segments`),

  createStrategy: (data: {
    porcentaje_aumento: number;
    vigencia_desde: string;
    segmentos: { fecha_desde: string; fecha_hasta: string; fecha_aplicacion: string }[];
  }) =>
    apiClient.post<{ success: boolean; estrategia: number }>('/pricing/strategy/new', data),

  editStrategy: (
    estrategia: number,
    data: {
      porcentaje_aumento: number;
      vigencia_desde: string;
      segments: { id?: number; fecha_desde: string; fecha_hasta: string; fecha_aplicacion: string }[];
    },
  ) =>
    apiClient.patch<{ success: boolean }>(`/pricing/strategy/${estrategia}/edit`, data),

  editPlanPrice: (idPlan: number, precio: number) =>
    apiClient.put<{ success: boolean }>(`/pricing/plan/${idPlan}/price`, { precio }),
};
