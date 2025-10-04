<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 z-40" @click="$emit('close')"></div>
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-lg p-6 m-4">
      <h2 class="text-2xl font-bold mb-4">{{ isEditing ? 'Edit Pengguna' : 'Tambah Pengguna Baru' }}</h2>
      
      <form @submit.prevent="saveUser">
        <div class="space-y-4">
          <div>
            <label class="block mb-1 font-medium">Nama Lengkap</label>
            <input v-model="form.name" type="text" class="form-input" required>
          </div>
          <div>
            <label class="block mb-1 font-medium">Alamat Email</label>
            <input v-model="form.email" type="email" class="form-input" required>
          </div>
          <!-- Password hanya wajib saat membuat user baru -->
          <div v-if="!isEditing">
            <label class="block mb-1 font-medium">Password</label>
            <input v-model="form.password" type="password" class="form-input" :required="!isEditing">
          </div>
          <div>
            <label class="block mb-1 font-medium">Peran (Role)</label>
            <select v-model="form.role" class="form-input" required>
              <option value="kasir">Kasir</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div v-if="form.role !== 'admin'">
          <label class="block mb-1 font-medium">Lokasi</label>
          <select v-model="form.locationId" class="form-input" :required="form.role !== 'admin'">
            <option :value="null" disabled>-- Pilih Lokasi --</option>
            <option v-for="location in locations" :key="location.id" :value="location.id">
              {{ location.name }}
            </option>
          </select>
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
import { ref, watch, computed, onMounted } from 'vue';
import { userService } from '@/api/user.service';
import { locationService } from '@/api/location.service';
import { useAuthStore } from '@/store/auth.store';
import Swal from 'sweetalert2';

const props = defineProps({ user: Object });
const emit = defineEmits(['close', 'saved']);
const authStore = useAuthStore();
const form = ref({});
const locations = ref([]);
const isSaving = ref(false);
const isEditing = computed(() => !!props.user);

onMounted(async () => {
  if (authStore.user.role === 'admin') {
    try {
      const { data } = await locationService.getLocations(); // Ganti jika nama fungsi Anda beda
      locations.value = data;
    } catch (error) {
      console.error("Gagal memuat daftar lokasi di dalam modal:", error);
    }
  }
});

watch(() => props.user, (newVal) => {
  if (newVal) {
    form.value = { id: newVal.id, name: newVal.name, email: newVal.email, role: newVal.role, locationId: newVal.locationId || null };
  } else {
    form.value = { name: '', email: '', password: '', role: 'kasir', locationId: null };
  }
}, { immediate: true });

watch(() => props.user, (newVal) => {
  if (newVal) {
    form.value = { id: newVal.id, name: newVal.name, email: newVal.email, role: newVal.role };
  } else {
  form.value = { name: '', email: '', password: '', role: 'kasir', locationId: null };
  }
}, { immediate: true });

const saveUser = async () => {
  isSaving.value = true;
  try {
    if (isEditing.value) {
      // Untuk edit, kita tidak mengirim password
      const { id, ...updateData } = form.value;
      await userService.updateUser(id, updateData);
    } else {
      await userService.createUser(form.value);
    }
    Swal.fire('Sukses!', `Pengguna berhasil ${isEditing.value ? 'diperbarui' : 'dibuat'}.`, 'success');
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
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-1 focus:ring-light-primary focus:border-light-primary dark:focus:ring-dark-primary dark:focus:border-dark-primary;
  
  /* --- PERBAIKAN DI SINI --- */
  /* Terapkan warna teks dan latar belakang secara eksplisit untuk tema gelap */
  @apply text-light-text dark:text-dark-text;
}

/* Kustomisasi tampilan dropdown di tema gelap untuk browser Webkit (Chrome, Safari) */
select.form-input:dark {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
}

/* Styling untuk opsi di dalam dropdown (dukungan terbatas) */
select.form-input option {
    @apply bg-light-base-100 text-light-text dark:bg-dark-base-200 dark:text-dark-text;
}
</style>