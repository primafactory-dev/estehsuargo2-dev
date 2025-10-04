<template>
  <div>
    <!-- Header Halaman -->
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h1 class="text-3xl font-bold">Manajemen Lokasi</h1>
      <button @click="openModal()" class="btn btn-primary">
        <PlusIcon class="w-5 h-5 mr-2" />
        Tambah Lokasi
      </button>
    </div>

    <!-- Tabel Lokasi -->
    <div v-if="loading" class="text-center p-10">Memuat data lokasi...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left min-w-[600px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="py-3 px-4">Nama Lokasi</th>
            <th class="py-3 px-4">Alamat</th>
            <th class="py-3 px-4">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="locations.length === 0">
            <td colspan="3" class="text-center py-10 text-gray-500">Belum ada lokasi yang ditambahkan.</td>
          </tr>
          <tr v-for="location in locations" :key="location.id" class="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/20">
            <td class="py-4 px-4 font-semibold">{{ location.name }}</td>
            <td class="py-4 px-4">{{ location.address || '-' }}</td>
            <td class="py-4 px-4">
              <div class="flex space-x-2">
                <button @click="openModal(location)" class="btn-icon text-yellow-500" title="Edit Lokasi">
                  <PencilIcon class="w-5 h-5" />
                </button>
                <button @click="confirmDelete(location)" class="btn-icon text-red-500" title="Hapus Lokasi">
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
  <LocationFormModal
    v-if="isModalOpen"
    :location="selectedLocation"
    @close="closeModal"
    @saved="handleSave"
  />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { locationService } from '@/api/location.service'; 
import Swal from 'sweetalert2';
import LocationFormModal from '@/components/locations/LocationFormModal.vue';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';

const locations = ref([]);
const loading = ref(true);
const isModalOpen = ref(false);
const selectedLocation = ref(null);

const fetchLocations = async () => {
  try {
    loading.value = true;
    const { data } = await locationService.getLocations();
    locations.value = data;
  } catch (error) {
    console.error("Gagal memuat lokasi:", error);
    Swal.fire('Error', 'Gagal memuat data lokasi.', 'error');
  } finally {
    loading.value = false;
  }
};

const openModal = (location = null) => {
  selectedLocation.value = location ? { ...location } : null;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedLocation.value = null;
};

const handleSave = () => {
  closeModal();
  fetchLocations();
};

const confirmDelete = (location) => {
  Swal.fire({
    title: 'Anda yakin?',
    text: `Lokasi "${location.name}" akan dihapus!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Batal',
    confirmButtonText: 'Ya, hapus!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await locationService.deleteLocation(location.id);
        Swal.fire('Terhapus!', 'Lokasi berhasil dihapus.', 'success');
        fetchLocations();
      } catch (error) {
        Swal.fire('Gagal!', error.response?.data?.message || 'Gagal menghapus lokasi.', 'error');
      }
    }
  });
};

onMounted(fetchLocations);
</script>

<style scoped>
/* Anda bisa menggunakan kembali style .btn dari UserIndex.vue jika sudah dibuat global */
.btn { @apply flex items-center font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors; }
.btn-primary { @apply bg-light-primary text-white dark:bg-dark-primary; }
.btn-icon { @apply p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors; }
</style>