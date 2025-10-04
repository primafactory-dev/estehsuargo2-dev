<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">
  Dashboard 
  <span v-if="authStore.user?.role === 'manager' && authStore.user?.Location?.name" class="text-xl font-semibold text-gray-500">
    - {{ authStore.user.Location.name }}
  </span>
</h1>
    
    <div v-if="loading" class="text-center p-10">Memuat data dasbor...</div>
    
    <div v-else-if="stats">
      <!-- Tampilan untuk ADMIN dan MANAGER -->
      <div v-if="authStore.user?.role !== 'kasir'" class="space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            :icon="CurrencyDollarIcon"
            title="Pendapatan Kasir Hari ini"
            :value="formatCurrency(stats.kpis.revenueToday)"
            iconBgColor="bg-green-100 dark:bg-green-900"
            iconColor="text-green-600 dark:text-green-400"
          />
          <StatCard 
            :icon="ReceiptPercentIcon"
            title="Total Transaksi Hari Ini "
            :value="stats.kpis.transactionsToday"
            iconBgColor="bg-blue-100 dark:bg-blue-900"
            iconColor="text-blue-600 dark:text-blue-400"
          />
          <!-- PERBAIKAN: Menggunakan computed property `topProductName` -->
          <StatCard 
            :icon="SparklesIcon"
            title="Produk Terlaris"
            :value="topProductName" 
            iconBgColor="bg-yellow-100 dark:bg-yellow-900"
            iconColor="text-yellow-600 dark:text-yellow-400"
          />
          <!-- PERBAIKAN: Menggunakan state `totalUsers` -->
           <StatCard 
            v-if="authStore.user?.role === 'admin'"
            :icon="UserGroupIcon"
            title="Pengguna Terdaftar"
            :value="totalUsers"
            iconBgColor="bg-purple-100 dark:bg-purple-900"
            iconColor="text-purple-600 dark:text-purple-400"
          />
        </div>
        
        <div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg">
          <SalesChart v-if="stats.salesChartData?.length > 0" :series-data="stats.salesChartData" />
          <div v-else class="text-center py-10 text-gray-500">
            <p>Tidak ada data penjualan dalam 7 hari terakhir.</p>
          </div>
        </div>
      </div>

      <!-- Tampilan SEDERHANA untuk KASIR -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard 
          :icon="CurrencyDollarIcon"
          title="Pendapatan Anda Hari Ini"
          :value="formatCurrency(stats.kpis.revenueToday)"
          iconBgColor="bg-green-100 dark:bg-green-900"
          iconColor="text-green-600 dark:text-green-400"
        />
        <StatCard 
          :icon="ReceiptPercentIcon"
          title="Transaksi Anda Hari Ini"
          :value="stats.kpis.transactionsToday"
          iconBgColor="bg-blue-100 dark:bg-blue-900"
          iconColor="text-blue-600 dark:text-blue-400"
        />

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/store/auth.store';
import { dashboardService } from '@/api/dashboard.service';
import { userService } from '@/api/user.service';
import Swal from 'sweetalert2';
import StatCard from '@/components/dashboard/StatCard.vue';
import SalesChart from '@/components/dashboard/SalesChart.vue';
import { CurrencyDollarIcon, ReceiptPercentIcon, SparklesIcon, UserGroupIcon } from '@heroicons/vue/24/outline';
import { formatCurrency } from '@/utils/formatters';

const authStore = useAuthStore();
const stats = ref(null);
const loading = ref(true);
const totalUsers = ref(0);

const topProductName = computed(() => {
  // Tambahkan pengecekan apakah 'Product' ada
  if (stats.value && stats.value.topProducts && stats.value.topProducts.length > 0 && stats.value.topProducts[0].name) {
    // Karena query baru, 'name' sekarang ada di level atas
    return stats.value.topProducts[0].name;
  }
  return 'N/A';
});

// ==========================================================
// PERBAIKAN UTAMA DI onMounted
// ==========================================================
onMounted(async () => {
  try {
    console.log("Dashboard.vue: Memulai onMounted...");
    loading.value = true; // Set loading ke true di awal

    // 1. Ambil data dasbor utama
    console.log("Memanggil dashboardService.getStats()...");
    const dashboardResponse = await dashboardService.getStats();
    stats.value = dashboardResponse.data;
    console.log("Data dasbor berhasil dimuat:", stats.value);

    // 2. Ambil data pengguna HANYA jika Admin
    if (authStore.user?.role === 'admin') {
      console.log("Peran adalah admin, memanggil userService.getUsers()...");
      const usersResponse = await userService.getUsers();
      totalUsers.value = usersResponse.data.length;
      console.log("Data pengguna berhasil dimuat, total:", totalUsers.value);
    }
    
    console.log("Semua data berhasil dimuat.");

  } catch (error) {
    // Jika ada error di salah satu panggilan API
    console.error("Dashboard.vue: Terjadi error di onMounted:", error.response || error);
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: error.response?.data?.message || 'Tidak dapat mengambil semua data dasbor.'
    });
  } finally {
    // Blok ini akan SELALU dijalankan, baik sukses maupun gagal
    console.log("Dashboard.vue: Menjalankan blok finally, loading diatur ke false.");
    loading.value = false;
  }
});
</script>