import client from './client';

export interface Delegation {
  id_empresa: number;
  cuit: number;
  pv: number;
  servicio_delegado: boolean;
  pv_afip: boolean;
  delegacion_aceptada: boolean;
  relacion_generada: boolean;
  credenciales: boolean;
}

export interface DelegationDetail {
  cuit: number;
  clave_fiscal: string;
  n_de_reintentos: number;
  fecha_hora: string;
}

export const consultationsApi = {
  delegationList: (search = '', page = 1) =>
    client.get<{ response: { data: Delegation[]; current_page: number; last_page: number; total: number } }>(
      '/consultations/delegation',
      { params: { search, page } },
    ),

  delegationDetail: (id: number) =>
    client.get<{ electronicBillingDelegation: { data: DelegationDetail[] } }>(
      `/consultations/delegation/${id}`,
    ),
};
