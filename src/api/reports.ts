import apiClient from './client';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const reportsApi = {
  billing: () =>
    apiClient.get('/reports/billing', { responseType: 'blob' }),

  mrr: (year: string, month: string) =>
    apiClient.get(`/reports/mrr/${year}/${month}`, { responseType: 'blob' }),

  churn: (year: string, month: string) =>
    apiClient.get(`/reports/churn/${year}/${month}`, { responseType: 'blob' }),

  churnAdmin: (year: string, month: string) =>
    apiClient.get(`/reports/churn-admin/${year}/${month}`, { responseType: 'blob' }),

  upsell: (year: string, month: string) =>
    apiClient.get(`/reports/upsell/${year}/${month}`, { responseType: 'blob' }),

  downsell: (year: string, month: string) =>
    apiClient.get(`/reports/downsell/${year}/${month}`, { responseType: 'blob' }),

  bonus: (fromDate: string, toDate: string) =>
    apiClient.get(`/reports/bonus/${fromDate}/${toDate}`, { responseType: 'blob' }),

  downloadBlob,
};
