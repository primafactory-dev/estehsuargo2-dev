<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">Manajemen Permintaan Stok</h1>

    <!-- Tabel Permintaan Stok -->
    <div v-if="loading" class="text-center p-10">Memuat permintaan stok...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left min-w-[900px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="py-3 px-4">Produk</th>
            <th class="py-3 px-4">Lokasi</th>
            <th class="py-3 px-4">Jumlah</th>
            <th class="py-3 px-4">Pemohon</th>
            <th class="py-3 px-4">Tanggal</th>
            <th class="py-3 px-4">Status</th>
            <th class="py-3 px-4">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="requests.length === 0">
            <td colspan="7" class="text-center py-10 text-gray-500">Tidak ada permintaan stok.</td>
          </tr>
          <tr v-for="req in requests" :key="req.id" class="border-b border-gray-200 dark:border-gray-700">
            <td class="py-4 px-4 font-semibold">{{ req.Product?.name || 'N/A' }}</td>
            <td class="py-4 px-4">{{ req.Location?.name || 'N/A' }}</td>
            <td class="py-4 px-4 font-bold">{{ req.quantity }}</td>
            <td class="py-4 px-4">{{ req.Requester?.name || 'N/A' }}</td>
            <td class="py-4 px-4 text-sm">{{ formatDateTime(req.createdAt) }}</td>
            <td class="py-4 px-4">
              <span class="px-2 py-1 text-xs font-semibold rounded-full capitalize" :class="getStatusClass(req.status)">
                {{ req.status.toLowerCase() }}
              </span>
            </td>
            <td class="py-4 px-4">
              <!-- Tampilkan aksi hanya jika status masih PENDING -->
              <div v-if="req.status === 'PENDING'" class="flex space-x-2">
                <button @click="handleAction(req, 'APPROVED')" class="btn-sm bg-green-500 text-white" title="Setujui">
                  <CheckIcon class="w-4 h-4" />
                </button>
                <button @click="handleAction(req, 'REJECTED')" class="btn-sm bg-red-500 text-white" title="Tolak">
                  <XMarkIcon class="w-4 h-4" />
                </button>
              </div>
              <span v-else class="text-xs text-gray-500">-</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { stockRequestService } from '@/api/stockRequest.service';
import { formatDateTime } from '@/utils/formatters';
import Swal from 'sweetalert2';
import { CheckIcon, XMarkIcon } from '@heroicons/vue/24/solid';

const requests = ref([]);
const loading = ref(true);

const fetchRequests = async () => {
  try {
    loading.value = true;
    const { data } = await stockRequestService.getRequests();
    requests.value = data;
  } catch (error) {
    Swal.fire('Error', 'Gagal memuat data permintaan stok.', 'error');
  } finally {
    loading.value = false;
  }
};

const handleAction = async (request, status) => {
    const actionText = status === 'APPROVED' ? 'menyetujui' : 'menolak';
    const result = await Swal.fire({
        title: `Anda yakin ingin ${actionText} permintaan ini?`,
        text: `Produk: ${request.Product.name}, Jumlah: ${request.quantity}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Ya, Lanjutkan!',
        cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
        try {
            await stockRequestService.handleRequest(request.id, { status });
            Swal.fire('Sukses!', `Permintaan telah berhasil di-${actionText}.`, 'success');
            fetchRequests(); // Muat ulang daftar untuk melihat perubahan status
        } catch (error) {
            Swal.fire('Gagal!', error.response?.data?.message || 'Gagal memproses permintaan.', 'error');
        }
    }
};

const getStatusClass = (status) => {
  return {
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300': status === 'PENDING',
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300': status === 'APPROVED',
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300': status === 'REJECTED',
  };
};

onMounted(fetchRequests);
</script>

<style scoped>
.btn-sm {
  @apply p-2 rounded-md hover:bg-opacity-80 transition-colors;
}
</style>