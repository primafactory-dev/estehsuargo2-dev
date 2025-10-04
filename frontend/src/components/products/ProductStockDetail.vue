<template>
  <div v-if="product" class="mt-8 bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg">
    <h2 class="text-2xl font-bold mb-4">
      Manajemen Stok: <span class="text-light-primary dark:text-dark-accent">{{ product.name }}</span>
    </h2>
    
    <div v-if="loading" class="text-center p-10">Memuat data stok...</div>
    <div v-else>
        <div class="flex justify-between items-center mb-4">
        <p>Total stok di semua lokasi: <span class="font-bold">{{ totalStock }}</span></p>
        <button @click="openAdjustModal(null)" 
                class="flex items-center justify-center px-4 py-2 bg-gray-200 text-gray-800 dark:bg-blue-600 dark:text-gray-200 rounded-lg font-semibold text-sm hover:bg-opacity-80 transition-colors">
            <PlusIcon class="w-5 h-5 mr-2" />
            <span>Tambah Stok di Lokasi Baru</span>
        </button>
        </div>

      <div class="overflow-x-auto">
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
    </div>
  </div>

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
import { ref, watch, computed } from 'vue';
import { inventoryService } from '@/api/inventory.service';
import { locationService } from '@/api/location.service';
import AdjustStockModal from './AdjustStockModal.vue';
import { PlusIcon } from '@heroicons/vue/24/outline';
import Swal from 'sweetalert2';

const props = defineProps({
  product: Object // Menerima produk yang dipilih dari parent
});

const emit = defineEmits(['stock-updated']);

const inventory = ref([]);
const allLocations = ref([]);
const loading = ref(true);
const isAdjustModalOpen = ref(false);
const selectedInventory = ref(null);

const totalStock = computed(() => inventory.value.reduce((sum, inv) => sum + inv.quantity, 0));
const locationsInUse = computed(() => inventory.value.map(inv => inv.locationId));

const fetchData = async () => {
  if (!props.product) return;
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
  } finally {
    loading.value = false;
  }
};

// Gunakan 'watch' untuk memuat data setiap kali produk yang dipilih berubah
watch(() => props.product, (newProduct) => {
    if (newProduct) {
        fetchData();
    }
}, { immediate: true });

const openAdjustModal = (inv) => {
    selectedInventory.value = inv;
    isAdjustModalOpen.value = true;
};
const closeAdjustModal = () => {
    isAdjustModalOpen.value = false;
};
const handleAdjustmentSave = () => {
    closeAdjustModal();
    fetchData(); // Muat ulang data detail
    emit('stock-updated'); // Beri tahu parent untuk muat ulang tabel utama
};
</script>