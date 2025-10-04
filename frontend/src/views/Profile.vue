<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">Profil Saya</h1>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Kolom Kiri: Foto Profil & Info -->
      <div v-if="authStore.user" class="lg:col-span-1 space-y-6">
        <div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg text-center">
          <input
            type="file"
            ref="fileInput"
            @change="handleFileChange"
            accept="image/*"
            class="hidden"
          />
          <!-- Gunakan optional chaining (?.) untuk keamanan tambahan -->
          <img
            :src="authStore.user?.profilePictureUrl || 'https://via.placeholder.com/150'"
            class="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-light-primary dark:border-dark-primary"
          />
          <h2 class="text-xl font-bold">{{ authStore.user.name }}</h2>
          <p class="text-gray-500 dark:text-gray-400">{{ authStore.user.email }}</p>
          <button
            @click="triggerFileInput"
            class="mt-4 w-full bg-light-secondary dark:bg-dark-secondary font-semibold py-2 px-4 rounded-lg hover:bg-opacity-80"
          >
            Ganti Foto
          </button>
        </div>
      </div>

      <!-- Kolom Kanan: Form Update -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Form Update Informasi Pribadi -->
        <div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg">
          <h3 class="text-xl font-bold mb-4">Informasi Pribadi</h3>
          <form @submit.prevent="handleUpdateProfile" class="space-y-4">
            <div>
              <label class="block mb-1 font-medium">Nama Lengkap</label>
              <input v-model="profileForm.name" type="text" class="form-input" required />
            </div>
            <div>
              <label class="block mb-1 font-medium">Alamat Email</label>
              <input v-model="profileForm.email" type="email" class="form-input" required />
            </div>
            <div class="text-right">
              <button
                type="submit"
                class="bg-light-primary dark:bg-dark-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-80"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
        <!-- Form Ganti Password -->
        <div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg">
          <h3 class="text-xl font-bold mb-4">Ganti Password</h3>
          <form @submit.prevent="handleChangePassword" class="space-y-4">
            <div>
              <label class="block mb-1 font-medium">Password Saat Ini</label>
              <input
                v-model="passwordForm.currentPassword"
                type="password"
                class="form-input"
                required
              />
            </div>
            <div>
              <label class="block mb-1 font-medium">Password Baru</label>
              <input
                v-model="passwordForm.newPassword"
                type="password"
                class="form-input"
                required
              />
            </div>
            <div class="text-right">
              <button
                type="submit"
                class="bg-gray-700 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-800"
              >
                Ubah Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// Pastikan path store ini benar, beberapa proyek menggunakan @/stores/auth.store
import { useAuthStore } from '@/store/auth.store'
import { profileService } from '@/api/profile.service'
import Swal from 'sweetalert2'

const backendBaseUrl = 'http://localhost:5000'
const authStore = useAuthStore()

const profileForm = ref({ name: '', email: '' })
const passwordForm = ref({ currentPassword: '', newPassword: '' })
const fileInput = ref(null)

onMounted(() => {
  if (authStore.user) {
    profileForm.value.name = authStore.user.name
    profileForm.value.email = authStore.user.email
  }
})

const handleUpdateProfile = async () => {
  try {
    const { data } = await profileService.updateMe(profileForm.value)
    // Asumsi: API mengembalikan data user yang sudah di-update
    authStore.updateUserProfile(data.user || data)
    Swal.fire('Sukses!', 'Profil Anda berhasil diperbarui.', 'success')
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Terjadi kesalahan.', 'error')
  }
}

const handleChangePassword = async () => {
  try {
    await profileService.changePassword(passwordForm.value)
    Swal.fire('Sukses!', 'Password Anda berhasil diubah.', 'success')
    passwordForm.value = { currentPassword: '', newPassword: '' } // Reset form
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Terjadi kesalahan.', 'error')
  }
}

const triggerFileInput = () => {
  fileInput.value.click()
}

// --- FUNGSI INI YANG DIPERBARUI ---
const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('picture', file);

  try {
    // Panggil API untuk mengunggah file
    const { data } = await profileService.uploadProfilePicture(formData);

    // Ambil URL LENGKAP dari respons backend menggunakan nama properti yang BENAR
    const fullImageUrl = data.profilePictureUrl; 

    // Cek apakah URL-nya ada di dalam respons
    if (fullImageUrl) {
      // Langsung gunakan URL lengkap yang sudah diberikan oleh backend
      // untuk memperbarui user state/store
      authStore.updateUserProfile({ profilePictureUrl: fullImageUrl });
      
      Swal.fire('Sukses!', 'Foto profil berhasil diunggah.', 'success');
    } else {
      // Error ini akan muncul jika backend karena suatu alasan tidak mengirimkan URL
      console.error('URL gambar (profilePictureUrl) tidak ditemukan dalam respons API:', data);
      Swal.fire('Gagal!', 'Respons dari server tidak valid.', 'error');
    }
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Gagal mengunggah foto.', 'error');
  }
};
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-light-primary focus:border-light-primary dark:focus:ring-dark-primary dark:focus:border-dark-primary;
}
</style>
