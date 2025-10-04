import apiClient from './apiClient';

export const productLogService = {
  getProductLogs() {
    return apiClient.get('/product-logs');
  }
};