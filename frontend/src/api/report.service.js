import apiClient from './apiClient';

export const reportService = {
  // Mengambil data ringkasan penjualan (agregat)
  getSalesSummary(params) {
    // params = { startDate, endDate }
    return apiClient.get('/reports/sales-summary', { params });
  }
};