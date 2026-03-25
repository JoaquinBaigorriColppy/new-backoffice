import client from './client';

export interface HistoryItem {
  id: number;
  accion: string;
  usuario: string;
  mail: string;
  entorno: string;
  created_at: string;
}

export interface HistoryListResponse {
  data: HistoryItem[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export const historyApi = {
  list: (search: string, page: number, limit = 25) =>
    client.get<HistoryListResponse>('/history', { params: { search, page, limit } }),

  findById: (id: number) =>
    client.get<HistoryItem[]>(`/history/${id}`),
};
