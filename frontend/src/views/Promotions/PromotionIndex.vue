<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">Manajemen Promo</h1>
      <button @click="openModal()" class="btn btn-primary">
        <PlusIcon class="w-5 h-5 mr-2" />
        Tambah Promo
      </button>
    </div>

    <div v-if="loading" class="text-center p-10">Memuat data promo...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="py-3 px-4">Nama Promo</th>
            <th class="py-3 px-4">Produk Terkait</th>
            <th class="py-3 px-4">Tipe</th>
            <th class="py-3 px-4">Status</th>
            <th class="py-3 px-4">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="promotions.length === 0">
            <td colspan="5" class="text-center py-10 text-gray-500">Belum ada promo yang dibuat.</td>
          </tr>
          <tr v-for="promo in promotions" :key="promo.id" class="border-b border-gray-200 dark:border-gray-700">
            <td class="py-4 px-4 font-semibold">{{ promo.name }}</td>
            <td class="py-4 px-4">{{ promo.Product?.name || 'N/A' }}</td>
            <td class="py-4 px-4">
              <span class="font-mono text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                {{ formatPromoType(promo) }}
              </span>
            </td>
            <td class="py-4 px-4">
              <span :class="['px-2 py-1 text-xs font-semibold rounded-full', promo.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800']">
                {{ promo.isActive ? 'Aktif' : 'Tidak Aktif' }}
              </span>
            </td>
            <td class="py-4 px-4">
              <div class="flex space-x-2">
                <button @click="openModal(promo)" class="btn-icon text-yellow-500" title="Edit Promo">
                  <PencilIcon class="w-5 h-5" />
                </button>
                <button @click="confirmDelete(promo)" class="btn-icon text-red-500" title="Hapus Promo">
                  <TrashIcon class="w-5 h-5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <PromotionFormModal
    v-if="isModalOpen"
    :promo="selectedPromo"
    @close="closeModal"
    @saved="handleSave"
  />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { promotionService } from '@/api/promotion.service'; // Impor sudah benar
import Swal from 'sweetalert2';
import PromotionFormModal from '@/components/promotions/PromotionFormModal.vue';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';

const promotions = ref([]);
const loading = ref(true);
const isModalOpen = ref(false);
const selectedPromo = ref(null);

// ==========================================================
// LENGKAPI FUNGSI-FUNGSI DI BAWAH INI
// ==========================================================

const fetchPromotions = async () => {
  try {
    loading.value = true;
    // Gunakan promotionService yang sudah diimpor
    const { data } = await promotionService.getPromotions();
    promotions.value = data;
  } catch (error) {
    console.error("Gagal memuat promo:", error);
    Swal.fire('Error', 'Gagal memuat data promo.', 'error');
  } finally {
    loading.value = false;
  }
};

const openModal = (promo = null) => {
  selectedPromo.value = promo ? { ...promo } : null;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedPromo.value = null;
};

const handleSave = () => {
  closeModal();
  fetchPromotions(); // Muat ulang data setelah menyimpan
};

const confirmDelete = (promo) => {
  Swal.fire({
    title: 'Anda yakin?',
    text: `Promo "${promo.name}" akan dihapus!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Batal',
    confirmButtonText: 'Ya, hapus!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Gunakan promotionService yang sudah diimpor
        await promotionService.deletePromotion(promo.id);
        Swal.fire('Terhapus!', 'Promo berhasil dihapus.', 'success');
        fetchPromotions(); // Muat ulang data setelah menghapus
      } catch (error) {
        Swal.fire('Gagal!', error.response?.data?.message || 'Gagal menghapus promo.', 'error');
      }
    }
  });
};

const formatPromoType = (promo) => {
  if (promo.type === 'BUY_X_GET_Y_FREE') {
    return `Beli ${promo.buyQuantity} Gratis ${promo.getQuantity}`;
  }
  return promo.type;
};

onMounted(fetchPromotions);
</script>

<style scoped>
.btn { @apply flex items-center font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors; }
.btn-primary { @apply bg-light-primary text-white dark:bg-dark-primary; }
.btn-secondary { @apply bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200; }
.btn-icon { @apply p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors; }
/* (Salin style .btn, .btn-primary, .btn-icon dari halaman lain) */
</style>