<template>
  <div>
    <!-- Header Halaman -->
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h1 class="text-3xl font-bold">Manajemen Pengguna</h1>
      <button @click="openModal()" class="btn btn-primary">
        <PlusIcon class="w-5 h-5 mr-2" />
        Tambah Pengguna
      </button>
    </div>

    <!-- Tabel Pengguna -->
    <div v-if="loading" class="text-center p-10">Memuat data pengguna...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left min-w-[600px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <!-- Header Kolom yang Bisa Di-sort -->
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('name')">
              <div class="flex items-center">
                Nama
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="name" />
              </div>
            </th>
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('email')">
              <div class="flex items-center">
                Email
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="email" />
              </div>
            </th>
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('Location.name')">
            <div class="flex items-center">
              Lokasi
              <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="Location.name" />
            </div>
            </th>
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('role')">
              <div class="flex items-center">
                Peran
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="role" />
              </div>
            </th>
            <th class="py-3 px-4">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="sortedUsers.length === 0">
            <td colspan="4" class="text-center py-10 text-gray-500">Tidak ada pengguna ditemukan.</td>
          </tr>
          <tr v-for="user in sortedUsers" :key="user.id" class="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/20">
            <td class="py-4 px-4 font-semibold">{{ user.name }}</td>
            <td class="py-4 px-4">{{ user.email }}</td>
            <td class="py-4 px-4">{{ user.Location?.name || '-' }}</td>
            <td class="py-4 px-4">
              <span class="px-2 py-1 text-xs font-semibold rounded-full capitalize" :class="getRoleClass(user.role)">
                {{ user.role }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex space-x-2">
                <button @click="openModal(user)" class="btn-icon text-yellow-500" title="Edit Pengguna">
                  <PencilIcon class="w-5 h-5" />
                </button>
                <button 
                  @click="confirmDelete(user)" 
                  :disabled="authStore.user.id === user.id"
                  class="btn-icon text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Hapus Pengguna">
                  <TrashIcon class="w-5 h-5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Komponen Modal -->
  <UserFormModal
    v-if="isModalOpen"
    :user="selectedUser"
    @close="closeModal"
    @saved="handleSave"
  />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { userService } from '@/api/user.service';
import { useAuthStore } from '@/store/auth.store';
import Swal from 'sweetalert2';
import UserFormModal from '@/components/users/UserFormModal.vue';
import SortArrows from '@/components/common/SortArrows.vue'; // <-- Impor komponen sortir
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';

const users = ref([]);
const loading = ref(true);
const isModalOpen = ref(false);
const selectedUser = ref(null);
const authStore = useAuthStore();

// --- State untuk Sorting ---
const sortKey = ref('name'); // Default sort berdasarkan nama
const sortDirection = ref('asc');

// --- Computed Property untuk Mengurutkan Pengguna ---
const sortedUsers = computed(() => {
  return [...users.value].sort((a, b) => {
    // Fungsi untuk mendapatkan nilai yang bersarang
    const getNestedValue = (obj, path) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

    let aValue = getNestedValue(a, sortKey.value) || '';
    let bValue = getNestedValue(b, sortKey.value) || '';

    // Pastikan nilai adalah string dan ubah ke huruf kecil untuk perbandingan
    aValue = String(aValue).toLowerCase();
    bValue = String(bValue).toLowerCase();

    if (aValue < bValue) return sortDirection.value === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection.value === 'asc' ? 1 : -1;
    return 0;
  });
});

// --- Fungsi untuk Mengubah Kunci atau Arah Sortir ---
const sortBy = (key) => {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortDirection.value = 'asc';
  }
};

const fetchUsers = async () => {
  try {
    loading.value = true;
    const { data } = await userService.getUsers();
    users.value = data;
  } catch (error) {
    console.error("Gagal memuat pengguna:", error);
    Swal.fire('Error', 'Gagal memuat data pengguna.', 'error');
  } finally {
    loading.value = false;
  }
};

const openModal = (user = null) => {
  console.log('Tombol "Tambah/Edit Pengguna" diklik.');
  selectedUser.value = user ? { ...user } : null;
  isModalOpen.value = true;
  console.log('isModalOpen sekarang:', isModalOpen.value);
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedUser.value = null;
};

const handleSave = () => {
  closeModal();
  fetchUsers();
};

const confirmDelete = (user) => {
  Swal.fire({
    title: 'Anda yakin?',
    text: `Pengguna "${user.name}" akan dihapus!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Batal',
    confirmButtonText: 'Ya, hapus!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await userService.deleteUser(user.id);
        Swal.fire('Terhapus!', 'Pengguna berhasil dihapus.', 'success');
        fetchUsers();
      } catch (error) {
        Swal.fire('Gagal!', error.response?.data?.message || 'Gagal menghapus pengguna.', 'error');
      }
    }
  });
};

const getRoleClass = (role) => {
  return {
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300': role === 'admin',
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300': role === 'manager',
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300': role === 'kasir',
  };
};

onMounted(fetchUsers);
</script>

<style scoped>
/* Menambahkan kelas utilitas global agar lebih rapi */
.btn {
  @apply flex items-center font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors;
}
.btn-primary {
  @apply bg-light-primary text-white dark:bg-dark-primary;
}
.btn-icon {
  @apply p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors;
}
</style>