<template>
  <!-- Latar belakang modal -->
  <div class="fixed inset-0 bg-black bg-opacity-60 z-40" @click="$emit('close')"></div>

  <!-- Dialog Modal -->
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-2xl shadow-xl w-full max-w-lg p-6 m-4">
      <!-- Header Modal -->
      <h2 class="text-2xl font-bold mb-4">{{ isEditing ? 'Edit Lokasi' : 'Tambah Lokasi Baru' }}</h2>
      
      <!-- Form -->
      <form @submit.prevent="saveLocation">
        <div class="space-y-4">
          <!-- Input Nama Lokasi -->
          <div>
            <label for="location-name" class="block mb-1 font-medium">Nama Lokasi</label>
            <input 
              id="location-name"
              v-model="form.name" 
              type="text" 
              class="form-input" 
              placeholder="Contoh: Cabang Jakarta Pusat"
              required
            >
          </div>
          
          <!-- Input Alamat Lokasi -->
          <div>
            <label for="location-address" class="block mb-1 font-medium">Alamat (Opsional)</label>
            <textarea 
              id="location-address"
              v-model="form.address" 
              rows="3" 
              class="form-input"
              placeholder="Contoh: Jl. Sudirman No. 123, Jakarta"
            ></textarea>
          </div>
        </div>

        <!-- Tombol Aksi -->
        <div class="mt-6 flex justify-end space-x-4">
          <button 
            type="button" 
            @click="$emit('close')" 
            class="px-6 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 font-semibold hover:bg-opacity-80"
          >
            Batal
          </button>
          <button 
            type="submit" 
            :disabled="isSaving" 
            class="btn btn-primary px-6 py-2 rounded-lg disabled:opacity-50"
          >
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
// Asumsikan Anda sudah membuat atau akan membuat service ini
import { locationService } from '@/api/location.service'; 
import Swal from 'sweetalert2';

// Mendefinisikan props dan emits
const props = defineProps({
  location: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['close', 'saved']);

// State reaktif untuk form
const form = ref({
  name: '',
  address: ''
});
const isSaving = ref(false);

// Computed property untuk menentukan mode (edit atau create)
const isEditing = computed(() => !!props.location);

// Watcher untuk mengisi form saat mode edit
watch(() => props.location, (newVal) => {
  if (newVal) {
    // Mode Edit: salin data dari prop
    form.value = { id: newVal.id, name: newVal.name, address: newVal.address || '' };
  } else {
    // Mode Create: reset form
    form.value = { name: '', address: '' };
  }
}, { immediate: true, deep: true });

// Fungsi untuk menyimpan data (create atau update)
const saveLocation = async () => {
  isSaving.value = true;
  try {
    if (isEditing.value) {
      // Panggil API update
      const { id, ...updateData } = form.value;
      await locationService.updateLocation(id, updateData);
    } else {
      // Panggil API create
      await locationService.createLocation(form.value);
    }
    Swal.fire({
      icon: 'success',
      title: 'Sukses!',
      text: `Lokasi berhasil ${isEditing.value ? 'diperbarui' : 'disimpan'}.`,
      timer: 1500,
      showConfirmButton: false
    });
    emit('saved'); // Kirim event ke parent untuk refresh data
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan lokasi.',
    });
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
/* Kelas utilitas untuk konsistensi input */
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary;
}
/* Menggunakan kelas global yang sudah ada */
.btn {
  @apply flex items-center justify-center font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors;
}
.btn-primary {
  @apply bg-light-primary text-white dark:bg-dark-primary;
}
</style>