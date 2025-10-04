<template>
  <div>
    <!-- Header Halaman dengan Filter dan Tombol Cetak -->
    <div class="mb-6">
      <!-- Baris Judul dan Tombol Cetak Utama -->
      <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
        <h1 class="text-3xl font-bold">Riwayat Transaksi</h1>
      </div>

      <!-- Baris Panel Filter -->
      <div class="flex items-center gap-2 flex-wrap bg-light-base-100 dark:bg-dark-base-200 p-3 rounded-lg shadow-sm">
        <label for="startDate" class="font-semibold text-sm text-gray-600 dark:text-gray-300">Filter Tanggal:</label>
        <input id="startDate" type="date" v-model="filters.startDate" class="form-input-sm">
        <span class="text-gray-500">hingga</span>
        <input type="date" v-model="filters.endDate" class="form-input-sm">
        <button @click="applyFilters" class="btn btn-secondary text-sm">Terapkan</button>
        <button
         v-if="authStore.user?.role === 'admin'"
        @click="printReport"
        :disabled="!filters.startDate || !filters.endDate"
        class="btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed">
        <PrinterIcon class="w-5 h-5 ml-15" />
        </button>
    </div>
    </div>

    <!-- Tabel Riwayat Transaksi -->
    <div v-if="loading" class="text-center p-10">Memuat riwayat transaksi...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left min-w-[900px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="py-3 px-4 cursor-pointer text-center" @click="sortBy('id')">
              <div class="flex items-center justify-center">
                ID Transaksi
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="id" />
              </div>
            </th>
            <th class="py-3 px-4">Operator</th>
            <th class="py-3 px-4 cursor-pointer text-center" @click="sortBy('totalAmount')">
              <div class="flex items-center justify-center">
                Total Belanja
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="totalAmount" />
              </div>
            </th>
            <th class="py-3 px-4 cursor-pointer text-center" @click="sortBy('paymentMethod')">
              <div class="flex items-center justify-center">
                Metode Bayar
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="paymentMethod" />
              </div>
            </th>
            <th class="py-3 px-4 text-center">Diskon</th>
            <th class="py-3 px-4 cursor-pointer text-center" @click="sortBy('createdAt')">
              <div class="flex items-center justify-center">
                Tanggal
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="createdAt" />
              </div>
            </th>
            <th class="py-3 px-4 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="sortedTransactions.length === 0">
            <td colspan="7" class="py-10 text-center text-gray-500">Tidak ada transaksi ditemukan untuk rentang tanggal ini.</td>
          </tr>
          <tr v-for="transaction in sortedTransactions" :key="transaction.id" class="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/20">
            <td class="py-4 px-4 font-mono text-center">{{ transaction.id }}</td>
            <td class="py-4 px-4 font-semibold">{{ transaction.User?.name || 'N/A' }}</td>
            <td class="py-4 px-4 text-center">{{ formatCurrency(transaction.totalAmount) }}</td>
            <td class="py-4 px-4 text-center">
              <span class="inline-flex items-center justify-center gap-2">
                <CurrencyDollarIcon v-if="transaction.paymentMethod === 'cash'" class="w-5 h-5 text-green-500" />
                <QrCodeIcon v-if="transaction.paymentMethod === 'qris'" class="w-5 h-5 text-blue-500" />
                <span class="font-semibold capitalize">{{ transaction.paymentMethod }}</span>
              </span>
            </td>
            <td class="py-4 px-4 text-center">
              <CheckCircleIcon v-if="transaction.discountsApplied" class="w-6 h-6 text-green-500 inline-block" />
              <span v-else class="text-gray-400">-</span>
            </td>
            <td class="py-4 px-4 text-sm text-center">{{ formatDateTime(transaction.createdAt) }}</td>
            <td class="py-4 px-4 text-center">
              <button @click="viewDetails(transaction)" class="btn-icon text-blue-500" title="Lihat Detail">
                <EyeIcon class="w-5 h-5" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useThemeStore } from '@/store/theme.store';
import { useAuthStore } from '@/store/auth.store';
import { transactionService } from '@/api/transaction.service';
import Swal from 'sweetalert2';
import SortArrows from '@/components/common/SortArrows.vue';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { EyeIcon, CurrencyDollarIcon, QrCodeIcon, CheckCircleIcon, PrinterIcon } from '@heroicons/vue/24/solid';

const themeStore = useThemeStore();
const authStore = useAuthStore();
const transactions = ref([]);
const loading = ref(true);
const router = useRouter(); 
const sortKey = ref('createdAt');
const sortDirection = ref('desc')

// --- Computed Property untuk Mengurutkan Transaksi ---


const filters = ref({
  startDate: new Date().toISOString().slice(0, 10), // Default: hari ini
  endDate: new Date().toISOString().slice(0, 10),   // Default: hari ini
});

const sortedTransactions = computed(() => {
  return [...transactions.value].sort((a, b) => {
    let aValue = a[sortKey.value];
    let bValue = b[sortKey.value];

    // Penanganan khusus untuk tanggal (string)
    if (sortKey.value === 'createdAt') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }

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

const fetchTransactions = async () => {
  try {
    loading.value = true;
    // Kirim filter sebagai query params
    const { data } = await transactionService.getTransactions(filters.value);
    transactions.value = data;
  } catch (error) {
    Swal.fire('Gagal!', 'Tidak dapat memuat data transaksi.', 'error');
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  fetchTransactions();
};

const printReport = () => {
  if (!filters.value.startDate || !filters.value.endDate) {
    Swal.fire('Info', 'Silakan pilih rentang tanggal terlebih dahulu.', 'info');
    return;
  }
  // Buka halaman cetak di tab baru dengan query params
  const routeData = router.resolve({
    name: 'TransactionPrint', // Nama rute yang akan kita buat
    query: { 
      start: filters.value.startDate, 
      end: filters.value.endDate 
    }
  });
  window.open(routeData.href, '_blank');
};


const viewDetails = async (transaction) => {
  Swal.fire({
    title: `Memuat Detail Transaksi ${transaction.id}`,
    didOpen: () => Swal.showLoading(),
    background: themeStore.theme === 'dark' ? '#1E293B' : '#FFFFFF',
    color: themeStore.theme === 'dark' ? '#E5E7EB' : '#111827',
  });

  try {
    const { data: detail } = await transactionService.getTransactionById(transaction.id);
    
    const itemsHtml = detail.TransactionDetails.map(item => `
      <tr class="border-b border-gray-200 dark:border-gray-700">
        <td class="p-2">${item.Product?.name || 'Produk Dihapus'}</td>
        <td class="p-2 text-center">${item.quantity}x</td>
        <td class="p-2 text-right">${formatCurrency(item.priceAtTransaction)}</td>
        <td class="p-2 text-right font-semibold">${formatCurrency(item.subtotal)}</td>
      </tr>
    `).join('');

    Swal.fire({
      background: themeStore.theme === 'dark' ? '#1E293B' : '#FFFFFF',
      color: themeStore.theme === 'dark' ? '#E5E7EB' : '#111827',
      
      title: `<span class="text-light-text dark:text-dark-text">Detail Transaksi ${detail.id}</span>`,
      html: `
        <div class="text-left text-sm space-y-2 text-gray-600 dark:text-gray-300">
          <p><strong>Operator:</strong> ${detail.User?.name || 'N/A'}</p>
          <p><strong>Tanggal:</strong> ${formatDateTime(detail.createdAt)}</p>
          <p><strong>Diskon Diterapkan:</strong> 
            <span class="font-semibold ${detail.discountsApplied ? 'text-green-500' : 'text-red-500'}">
              ${detail.discountsApplied ? 'Ya' : 'Tidak'}
            </span>
          </p>
          
          <hr class="my-3 border-gray-300 dark:border-gray-600">
          
          <h4 class="font-bold text-md mt-4 text-light-text dark:text-dark-text">Rincian Item:</h4>
          <div class="overflow-x-auto">
            <table class="w-full mt-2 border-collapse">
              <thead>
                <tr class="bg-gray-100 dark:bg-dark-base-100">
                  <th class="p-2 text-left font-semibold">Item</th>
                  <th class="p-2 text-center font-semibold">Qty</th>
                  <th class="p-2 text-right font-semibold">Harga</th>
                  <th class="p-2 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody>${itemsHtml}</tbody>
            </table>
          </div>
          
          <hr class="my-3 border-gray-300 dark:border-gray-600">

          <div class="text-right font-bold text-lg mt-4 text-light-text dark:text-dark-text">
            Total: <span class="text-light-primary dark:text-dark-accent">${formatCurrency(detail.totalAmount)}</span>
          </div>
        </div>
      `,
      showCloseButton: true,
      showConfirmButton: false,
      width: '600px',
    });

  } catch (error) {
    Swal.fire({
        background: themeStore.theme === 'dark' ? '#1E293B' : '#FFFFFF',
        color: themeStore.theme === 'dark' ? '#E5E7EB' : '#111827',
        icon: 'error',
        title: 'Gagal!', 
        text: 'Tidak dapat memuat detail transaksi.'
    });
  }
};

onMounted(fetchTransactions);
</script>

<style scoped>
.btn-icon {
  @apply p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors;
}
.form-input-sm {
  @apply px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none text-sm;
}
</style>
