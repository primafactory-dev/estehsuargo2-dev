import apiClient from './apiClient';

export const promotionService = {
  getPromotions() {
    return apiClient.get('/promotions');
  },
  createPromotion(promoData) {
    return apiClient.post('/promotions', promoData);
  },
  updatePromotion(id, promoData) {
    return apiClient.put(`/promotions/${id}`, promoData);
  },
  deletePromotion(id) {
    return apiClient.delete(`/promotions/${id}`);
  }
};