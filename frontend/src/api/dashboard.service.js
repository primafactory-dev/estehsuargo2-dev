import apiClient from './apiClient';

export const dashboardService = {
  getStats() {
    return apiClient.get('/dashboard');
  }
};