import apiClient from './apiClient';

export const inventoryService = {
  // Mengambil semua data inventaris untuk satu produk
  getInventoryByProduct(productId) {
  return apiClient.get(`/inventories/product/${productId}`);
},

  // Menyesuaikan stok (menambah/mengurangi)
  adjustStock(payload) {
    // payload = { productId, locationId, quantity, type: 'adjustment' }
    return apiClient.post('/inventories/adjust', payload);
  },
  
  // Menambah entri inventaris baru untuk produk di lokasi baru
  addStockToNewLocation(payload) {
    // payload = { productId, locationId, quantity }
    return apiClient.post('/inventories', payload);
  }
};