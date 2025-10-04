import apiClient from './apiClient';

export const userService = {
  getUsers() {
    return apiClient.get('/users');
  },
  getUserCount() {
    // Untuk saat ini, kita gunakan endpoint yang ada.
    // Di aplikasi produksi, lebih baik membuat endpoint backend /api/users/count
    return apiClient.get('/users'); 
  },
  createUser(userData) {
    return apiClient.post('/users', userData);
  },
  updateUser(id, userData) {
    return apiClient.put(`/users/${id}`, userData);
  },
  deleteUser(id) {
    return apiClient.delete(`/users/${id}`);
  },
  uploadProfilePicture(formData) {
    // Kita biarkan Axios yang menentukan Content-Type secara otomatis
    // karena kita mengirim FormData. Browser akan menyetelnya ke
    // 'multipart/form-data' dengan boundary yang benar.
    return apiClient.put('/profile/picture', formData); 
  }
};