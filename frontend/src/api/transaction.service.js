import apiClient from './apiClient';

export const transactionService = {
  
    createTransaction(transactionData) {
    return apiClient.post('/transactions', transactionData);
  },
  getTransactions() {
    return apiClient.get('/transactions');
  },
  getTransactionById(id) {
    return apiClient.get(`/transactions/${id}`);
  },
  getTransactions(params) { // <-- Terima 'params'
  return apiClient.get('/transactions', { params }); // <-- Kirim sebagai query params
}
};