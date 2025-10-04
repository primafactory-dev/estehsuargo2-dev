import apiClient from './apiClient';

/**
 * authService
 * Objek ini berisi semua fungsi yang berhubungan dengan endpoint otentikasi.
 * Setiap fungsi mengembalikan sebuah Promise dari Axios.
 */
export const authService = {

  /**
   * Mengirimkan kredensial pengguna ke endpoint login.
   * @param {object} credentials Objek yang berisi email dan password.
   * @param {string} credentials.email Email pengguna.
   * @param {string} credentials.password Password pengguna.
   * @returns {Promise} Axios promise yang berisi response dari server, 
   *                    termasuk data pengguna dan token JWT jika berhasil.
   */
  login(credentials) {
    return apiClient.post('/auth/login', credentials);
  },

  /**
   * Mengirimkan data pengguna baru ke endpoint registrasi.
   * (Catatan: Dalam aplikasi kita, registrasi publik mungkin tidak ada,
   * tetapi fungsi ini berguna jika Admin diizinkan membuat pengguna baru
   * melalui endpoint yang berbeda atau jika registrasi publik ditambahkan nanti).
   * @param {object} userData Objek yang berisi data pengguna baru.
   * @param {string} userData.name Nama lengkap.
   * @param {string} userData.email Email.
   * @param {string} userData.password Password.
   * @param {string} [userData.role] Peran pengguna (opsional).
   * @returns {Promise} Axios promise yang berisi response dari server.
   */
  register(userData) {
    return apiClient.post('/auth/register', userData);
  },

  // Anda bisa menambahkan fungsi terkait auth lainnya di sini jika diperlukan,
  // misalnya: forgotPassword, resetPassword, dll.

};