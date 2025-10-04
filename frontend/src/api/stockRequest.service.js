import apiClient from './apiClient';

export const stockRequestService = {
  createRequest(requestData) {
    return apiClient.post('/stock-requests', requestData);
  },

  // --- FUNGSI BARU ---
  // Mengambil semua permintaan (untuk Admin)
  getRequests() {
    return apiClient.get('/stock-requests');
  },

  // Menangani permintaan (approve/reject)
  handleRequest(requestId, action) {
    // action = { status: 'APPROVED' } atau { status: 'REJECTED' }
    return apiClient.put(`/stock-requests/${requestId}/handle`, action);
  }
};