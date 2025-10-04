<template>
  <div class="flex items-center justify-center min-h-screen bg-light-base-200 dark:bg-dark-base-200 p-4">
    <div class="w-full max-w-4xl flex flex-col md:flex-row rounded-2xl shadow-2xl overflow-hidden">
      
      <!-- Kolom Kiri: Visual & Branding -->
      <div class="md:w-1e/2 p-12 flex flex-col justify-center items-center text-center text-white bg-gradient-to-br from-light-primary to-blue-600 dark:from-dark-primary dark:to-blue-800">
        <h1 class="text-4xl font-extrabold mb-3">Es Teh Suargo</h1>
        <p class="text-lg">Rezekiku soko duetemu, ndang tuku</p>
      </div>

      <!-- Kolom Kanan: Form Login -->
      <div class="md:w-1/2 p-8 md:p-12 bg-light-base-100 dark:bg-dark-base-100">
        <h2 class="text-3xl font-bold mb-2 text-light-text dark:text-dark-text">Selamat Datang</h2>
        <p class="text-gray-500 dark:text-gray-400 mb-8">Silakan masuk untuk melanjutkan.</p>

        <form @submit.prevent="handleLogin">
          <div class="space-y-6">
            
            <!-- Input Email -->
            <div>
              <label for="email-address" class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Alamat Email</label>
              <div class="flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus-within:ring-2 focus-within:ring-light-primary dark:focus-within:ring-dark-primary">
                <UserIcon class="h-5 w-5 text-gray-400 flex-shrink-0" />
                <input v-model="email" id="email-address" name="email" type="email" autocomplete="email" required
                  class="form-input"
                  placeholder="anda@email.com">
              </div>
            </div>
            
            <!-- PERBAIKAN UTAMA: Input Password dengan Toggle Visibilitas -->
            <div>
              <label for="password" class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
              <div class="flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus-within:ring-2 focus-within:ring-light-primary dark:focus-within:ring-dark-primary">
                <LockClosedIcon class="h-5 w-5 text-gray-400 flex-shrink-0" />
                <input v-model="password" id="password" name="password" :type="passwordFieldType" autocomplete="current-password"
                  required
                  class="form-input"
                  placeholder="••••••••">
                <!-- Tombol Toggle Ikon Mata -->
                <button type="button" @click="togglePasswordVisibility" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  <EyeIcon v-if="passwordFieldType === 'password'" class="h-5 w-5" />
                  <EyeSlashIcon v-else class="h-5 w-5" />
                </button>
              </div>
            </div>

          </div>
          
          <p v-if="errorMessage" class="text-sm text-red-500 mt-4">{{ errorMessage }}</p>

          <div class="mt-8">
            <button type="submit" :disabled="isLoggingIn"
              class="w-full flex justify-center items-center py-3 px-4 border border-transparent text-lg font-medium rounded-xl text-white bg-light-primary hover:bg-opacity-80 dark:bg-dark-primary dark:hover:bg-opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-wait">
              <svg v-if="isLoggingIn" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isLoggingIn ? 'Memproses...' : 'Masuk' }}
            </button>
          </div>
        </form>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'; // Import 'computed'
import { useAuthStore } from '@/store/auth.store';
import Swal from 'sweetalert2';
// Import Ikon Mata
import { UserIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/solid';

const authStore = useAuthStore();
const email = ref('');
const password = ref('');
const isLoggingIn = ref(false);
const errorMessage = ref('');

// --- LOGIKA UNTUK VISIBILITAS PASSWORD ---
const isPasswordVisible = ref(false);

// Computed property untuk menentukan tipe input secara dinamis
const passwordFieldType = computed(() => {
  return isPasswordVisible.value ? 'text' : 'password';
});

// Fungsi untuk mengubah status visibilitas
const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value;
};
// --- SELESAI LOGIKA ---

const handleLogin = async () => {
  if (isLoggingIn.value) return;
  isLoggingIn.value = true;
  errorMessage.value = '';
  try {
    await authStore.login({ email: email.value, password: password.value });
    Swal.fire({
      icon: 'success',
      title: 'Login Berhasil!',
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Terjadi kesalahan saat mencoba login.';
  } finally {
    isLoggingIn.value = false;
  }
};
</script>

<style scoped>
.form-input {
  @apply w-full text-lg bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-500 text-gray-900 dark:text-gray-100;
}
</style>