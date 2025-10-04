<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 z-40" @click="$emit('close')"></div>
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-lg p-6 m-4">
      <h2 class="text-2xl font-bold mb-4">{{ isEditing ? 'Edit Lokasi' : 'Tambah Lokasi Baru' }}</h2>
      
      <form @submit.prevent="saveLocation">
        <div class="space-y-4">
          <div>
            <label class="block mb-1 font-medium">Nama Lokasi</label>
            <input v-model="form.name" type="text" class="form-input" required>
          </div>
          <div>
            <label class="block mb-1 font-medium">Alamat (Opsional)</label>
            <textarea v-model="form.address" rows="3" class="form-input"></textarea>
          </div>
        </div>

        <div class="mt-6 flex justify-end space-x-4">
          <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-opacity-80">Batal</button>
          <button type="submit" :disabled="isSaving" class="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-bold hover:bg-opacity-80">
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { locationService } from '@/api/location.service';
import Swal from 'sweetalert2';

const props = defineProps({ location: Object });
const emit = defineEmits(['close', 'saved']);

const form = ref({});
const isSaving = ref(false);
const isEditing = computed(() => !!props.location);

watch(() => props.location, (newVal) => {
  if (newVal) {
    form.value = { ...newVal };
  } else {
    form.value = { name: '', address: '' };
  }
}, { immediate: true });

const saveLocation = async () => {
  isSaving.value = true;
  try {
    if (isEditing.value) {
      await locationService.updateLocation(props.location.id, form.value);
    } else {
      await locationService.createLocation(form.value);
    }
    Swal.fire('Sukses!', `Lokasi berhasil ${isEditing.value ? 'diperbarui' : 'disimpan'}.`, 'success');
    emit('saved');
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Terjadi kesalahan.', 'error');
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-light-primary focus:border-light-primary dark:focus:ring-dark-primary dark:focus:border-dark-primary;
}
</style>