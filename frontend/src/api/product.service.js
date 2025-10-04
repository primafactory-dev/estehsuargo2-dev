import apiClient from './apiClient';

export const productService = {
  getProducts() {
    return apiClient.get('/products');
  },
  getProduct(id) {
    return apiClient.get(`/products/${id}`);
  },
  // We send FormData because we might include an image
  createProduct(data) {
    return apiClient.post('/products', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  updateProduct(id, data) {
    return apiClient.put(`/products/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  deleteProduct(id) {
    return apiClient.delete(`/products/${id}`);
  }
};