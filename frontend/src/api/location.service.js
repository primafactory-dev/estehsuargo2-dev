import apiClient from './apiClient';

export const locationService = {
  // PASTIKAN NAMA FUNGSI INI ADALAH 'getLocations'
  getLocations() { 
    return apiClient.get('/locations');
  },
  createLocation(locationData) {
    return apiClient.post('/locations', locationData);
  },
  updateLocation(id, locationData) {
    return apiClient.put(`/locations/${id}`, locationData);
  },
  deleteLocation(id) {
    return apiClient.delete(`/locations/${id}`);
  }
};