<template>
  <!-- Backdrop -->
  <div class="fixed inset-0 bg-black bg-opacity-50 z-40" @click="$emit('close')"></div>

  <!-- Modal Utama -->
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-2xl p-6 m-4 flex flex-col" style="max-height: 90vh;">
      <!-- Header -->
      <div class="mb-4 flex-shrink-0">
        <h2 class="text-2xl font-bold">Detail Stok: {{ product.name }}</h2>
        <p class="text-gray-500">Total stok di semua lokasi: <span class="font-bold">{{ totalStock }}</span></p>
      </div>

      <!-- Tabel Stok per Lokasi -->
      <div v-if="loading" class="text-center p-10">Memuat data stok...</div>
      <div v-else class="flex-grow overflow-y-auto custom-scrollbar pr-2">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-gray-300 dark:border-gray-700">
              <th class="py-2 px-4">Lokasi</th>
              <th class="py-2 px-4">Stok Saat Ini</th>
              <th class="py-2 px-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="inventory.length === 0">
                <td colspan="3" class="text-center py-8 text-gray-500">Produk ini belum memiliki stok di lokasi manapun.</td>
            </tr>
            <tr v-for="inv in inventory" :key="inv.locationId" class="border-b border-gray-300 dark:border-gray-700">
              <td class="py-3 px-4 font-semibold">{{ inv.Location.name }}</td>
              <td class="py-3 px-4">{{ inv.quantity }}</td>
              <td class="py-3 px-4">
                <button @click="openAdjustModal(inv)" class="text-sm font-semibold text-light-primary dark:text-dark-accent hover:underline">
                  Sesuaikan
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Tombol Aksi Bawah -->
      <div class="mt-6 flex justify-between items-center flex-shrink-0">
        <button @click="openAdjustModal(null)" class="btn btn-secondary">
          Tambah Stok di Lokasi Baru
        </button>
        <button @click="$emit('close')" class="px-6 py-2 rounded-lg font-semibold">Tutup</button>
      </div>
    </div>
  </div>
  
  <!-- Modal Penyesuaian Stok (dipanggil secara kondisional) -->
  <AdjustStockModal
    v-if="isAdjustModalOpen"
    :product="product"
    :inventory="selectedInventory"
    :all-locations="allLocations"
    :locations-in-use="locationsInUse"
    @close="closeAdjustModal"
    @saved="handleAdjustmentSave"
  />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { inventoryService } from '@/api/inventory.service';
import { locationService } from '@/api/location.service';
import AdjustStockModal from './AdjustStockModal.vue';
import Swal from 'sweetalert2';

const props = defineProps({ product: Object });
const emit = defineEmits(['close', 'stock-updated']);

const inventory = ref([]);
const allLocations = ref([]);
const loading = ref(true);
const isAdjustModalOpen = ref(false);
const selectedInventory = ref(null);

const totalStock = computed(() => inventory.value.reduce((sum, inv) => sum + inv.quantity, 0));
const locationsInUse = computed(() => inventory.value.map(inv => inv.locationId));

const fetchData = async () => {
    try {
        loading.value = true;
        const [invResponse, locResponse] = await Promise.all([
            inventoryService.getInventoryByProduct(props.product.id),
            locationService.getLocations(),
        ]);
        inventory.value = invResponse.data;
        allLocations.value = locResponse.data;
    } catch (error) {
        Swal.fire('Error', 'Gagal memuat detail stok.', 'error');
        emit('close');
    } finally {
        loading.value = false;
    }
};

onMounted(fetchData);

const openAdjustModal = (inv) => {
    selectedInventory.value = inv;
    isAdjustModalOpen.value = true;
};

const closeAdjustModal = () => {
    isAdjustModalOpen.value = false;
};

const handleAdjustmentSave = () => {
    closeAdjustModal();
    fetchData(); // Muat ulang data setelah penyesuaian
    emit('stock-updated'); // Beri tahu parent (ProductIndex) untuk muat ulang juga
};
</script>

<style scoped>
/* Tambahkan style untuk tombol sekunder jika belum ada */
.btn.btn-secondary {
    @apply bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200;
}
</style>