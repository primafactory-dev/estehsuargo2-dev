import { defineStore } from 'pinia';
import { authService } from '@/api/auth.service';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')),
    token: localStorage.getItem('token')
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    async login(credentials) {
      try {
        const { data } = await authService.login(credentials);
        this.user = data.user;
        this.token = data.token;
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        router.push('/'); // Arahkan ke dashboard setelah login
      } catch (error) {
        console.error("Login gagal:", error);
        throw error;
      }
    },
    logout() {
        this.user = null;
        this.token = null;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        router.push({ name: 'Login' });
    },

    // --- INI BAGIAN YANG HILANG ---
    // Aksi ini digunakan untuk memperbarui data user di state
    // setelah ada perubahan di halaman profil.
    updateUserProfile(newUserData) {
      // Menggabungkan data user lama dengan data baru
      this.user = { ...this.user, ...newUserData };
      // Simpan kembali ke localStorage agar data tetap ada saat refresh
      localStorage.setItem('user', JSON.stringify(this.user));
    }
    // --- AKHIR BAGIAN YANG HILANG ---
  }
});