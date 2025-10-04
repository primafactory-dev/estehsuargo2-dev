<template>
  <div v-if="loading" class="p-10 text-center font-sans text-gray-500">Memuat data laporan...</div>
  <div v-else id="print-area" class="p-8 font-sans bg-white text-black">
    <!-- Header Laporan -->
    <header class="text-center mb-8 border-b-2 border-black pb-4">
      <h1 class="text-3xl font-bold">Laporan Penjualan</h1>
      <p class="text-lg font-semibold text-gray-700">Es Teh Suargo</p>
      <p class="text-sm text-gray-600">Periode: {{ formatDate(route.query.start) }} - {{ formatDate(route.query.end) }}</p>
    </header>

    <!-- Ringkasan Agregat dalam Bentuk Kartu -->
    <section v-if="summary" class="mb-8">
      <h2 class="text-xl font-bold mb-4">Ringkasan</h2>
      <div class="grid grid-cols-4 gap-4">
        <div class="summary-card">
          <p class="summary-title">Total Pendapatan</p>
          <p class="summary-value">{{ formatCurrency(summary.totalRevenue) }}</p>
        </div>
        <div class="summary-card">
          <p class="summary-title">Jumlah Transaksi</p>
          <p class="summary-value">{{ summary.transactionCount }}</p>
        </div>
        <div class="summary-card">
          <p class="summary-title">Rata-rata/Transaksi</p>
          <p class="summary-value">{{ formatCurrency(summary.averagePerTransaction) }}</p>
        </div>
        <div class="summary-card">
          <p class="summary-title">Produk Terlaris</p>
          <p class="summary-value-small">{{ summary.topSellingProduct?.name || 'N/A' }}</p>
          <p class="text-sm text-gray-600">{{ summary.topSellingProduct ? `(${summary.topSellingProduct.quantity} terjual)` : '' }}</p>
        </div>
      </div>
    </section>

    <!-- Rincian Transaksi dengan Item -->
    <section>
      <h2 class="text-xl font-bold mb-4">Rincian Transaksi</h2>
      <div v-if="transactions.length === 0" class="p-4 text-center text-gray-500">
        Tidak ada transaksi pada periode ini.
      </div>
      <!-- Loop untuk setiap blok transaksi -->
      <div v-for="tx in transactions" :key="tx.id" class="transaction-block">
        <!-- Header per Transaksi -->
        <div class="transaction-header">
          <div>
            <span class="font-bold">ID Transaksi: {{ tx.id }}</span>
            <span class="mx-2">|</span>
            <span>Operator: {{ tx.User?.name || 'N/A' }}</span>
          </div>
          <div class="text-sm text-gray-600">{{ formatDateTime(tx.createdAt) }}</div>
        </div>
        
        <!-- Tabel Rincian Item untuk transaksi ini -->
        <table class="w-full text-sm mt-2">
          <thead>
            <tr class="border-b border-gray-300">
              <th class="p-1 text-left font-semibold">Item</th>
              <th class="p-1 text-center font-semibold">Qty</th>
              <th class="p-1 text-right font-semibold">Harga</th>
              <th class="p-1 text-right font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in tx.TransactionDetails" :key="item.id">
              <td class="p-1">{{ item.Product?.name || 'Produk Dihapus' }}</td>
              <td class="p-1 text-center">{{ item.quantity }}x</td>
              <td class="p-1 text-right">{{ formatCurrency(item.priceAtTransaction) }}</td>
              <td class="p-1 text-right font-medium">{{ formatCurrency(item.subtotal) }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Footer per Transaksi -->
        <div class="transaction-footer">
          <div>
            Metode Bayar: <span class="font-semibold capitalize">{{ tx.paymentMethod }}</span>
            <span v-if="tx.discountsApplied" class="ml-2 font-semibold text-green-600">(Diskon Diterapkan)</span>
          </div>
          <div class="font-bold text-base">
            Total: {{ formatCurrency(tx.totalAmount) }}
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { transactionService } from '@/api/transaction.service';
import { reportService } from '@/api/report.service';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

const route = useRoute();
const loading = ref(true);
const transactions = ref([]);
const summary = ref(null);

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

onMounted(async () => {
  const { start, end } = route.query;
  if (!start || !end) {
    document.body.innerHTML = "<h1>Parameter tanggal tidak valid. Silakan tutup tab ini.</h1>";
    return;
  }
  
  try {
    const [summaryRes, transactionsRes] = await Promise.all([
        reportService.getSalesSummary({ startDate: start, endDate: end }),
        transactionService.getTransactions({ startDate: start, endDate: end })
    ]);
    
    summary.value = summaryRes.data;
    transactions.value = transactionsRes.data;

  } catch (error) {
    console.error("Gagal memuat data laporan:", error);
    document.body.innerHTML = `<h1>Gagal memuat data laporan. Error: ${error.message}. Silakan periksa konsol backend.</h1>`;
  } finally {
    loading.value = false;
    await nextTick();
    window.print();
  }
});
</script>

<style>
/* Style ini bersifat global (tidak 'scoped') agar bisa diterapkan saat cetak */
.summary-card {
  @apply border border-gray-300 p-4 rounded-lg;
}
.summary-title {
  @apply text-sm text-gray-500 font-semibold;
}
.summary-value {
  @apply text-2xl font-bold text-black;
}
.summary-value-small {
  @apply text-xl font-bold text-black truncate;
}

.transaction-block {
  @apply border border-gray-300 rounded-lg p-4 mb-4;
  page-break-inside: avoid;
}
.transaction-header {
  @apply flex justify-between items-center text-sm;
}
.transaction-footer {
  @apply flex justify-between items-center mt-3 pt-3 border-t border-gray-300 text-sm;
}

@media print {
  body * {
    visibility: hidden;
  }
  #print-area, #print-area * {
    visibility: visible;
  }
  #print-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }
  .summary-card {
    box-shadow: none !important;
    background-color: #F9FAFB !important;
  }
  .transaction-block {
    border-color: #CBD5E0 !important;
  }
  @page {
    size: A4 landscape;
    margin: 1.5cm;
  }
}
</style>