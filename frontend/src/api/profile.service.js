// file: frontend/src/api/profile.service.js
import apiClient from './apiClient';

// NAMA VARIABEL INI HARUS 'profileService'
export const profileService = { 
  getMe() {
    return apiClient.get('/profile/me');
  },
  updateMe(profileData) {
    return apiClient.put('/profile/me', profileData);
  },
  changePassword(passwordData) {
    return apiClient.put('/profile/change-password', passwordData);
  },
  uploadProfilePicture(formData) {
    return apiClient.put('/profile/picture', formData);
  }
};