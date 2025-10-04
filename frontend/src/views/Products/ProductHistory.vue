<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">Riwayat Perubahan Produk</h1>

    <div v-if="loading" class="text-center p-10">Memuat riwayat...</div>
    <div v-else-if="logs.length === 0" class="text-center p-10 text-gray-500">
      Belum ada riwayat perubahan produk.
    </div>
    <div v-else class="space-y-4">
      <div v-for="log in logs" :key="log.id" class="bg-light-base-100 dark:bg-dark-base-200 p-4 rounded-lg shadow-sm">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <span class="px-2 py-1 text-xs font-bold rounded-full" :class="getActionClass(log.action)">
              {{ log.action }}
            </span>
            <span class="font-semibold">{{ log.productName }}</span>
          </div>
          <div class="text-xs text-gray-500 dark:text-gray-400">
            {{ formatDateTime(log.createdAt) }}
          </div>
        </div>
        <div class="text-sm mt-2 text-gray-600 dark:text-gray-300">
          Dilakukan oleh: <span class="font-semibold">{{ log.User?.name || 'N/A' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { productLogService } from '@/api/productLog.service';
import { formatDateTime } from '@/utils/formatters';
import Swal from 'sweetalert2';

const logs = ref([]);
const loading = ref(true);

const fetchLogs = async () => {
  try {
    loading.value = true;
    const { data } = await productLogService.getProductLogs();
    logs.value = data;
  } catch (error) {
    Swal.fire('Error', 'Gagal memuat riwayat perubahan.', 'error');
  } finally {
    loading.value = false;
  }
};

const getActionClass = (action) => {
  switch (action) {
    case 'CREATED': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'UPDATED': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case 'DELETED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default: return 'bg-gray-100 text-gray-800';
  }
};

onMounted(fetchLogs);
</script>