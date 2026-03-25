import client from './client';

export interface InflationRate {
  periodo: string;
  indice: number;
}

export const filesApi = {
  agipLastUpload: () =>
    client.get<{ fecha_desde: string }[]>('/files/agip/last'),

  agipImport: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return client.post<{ success: boolean }>('/files/agip/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  inflationList: () =>
    client.get<{ data: InflationRate[] }>('/files/inflation'),

  inflationCreate: (periodo: string, indice: number) =>
    client.post('/files/inflation', { periodo, indice }),
};
