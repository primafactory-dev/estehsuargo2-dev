<template>
  <div>
    <!-- Bagian Master: Manajemen Produk -->
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h1 class="text-3xl font-bold">Manajemen Produk</h1>
      <button v-if="authStore.user?.role === 'admin'" @click="openProductModal()" class="btn btn-primary">
        <PlusIcon class="w-5 h-5 mr-2" />
        Tambah Produk
      </button>
    </div>

    <div v-if="loading" class="text-center p-10">Memuat data produk...</div>
    <div v-else class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-xl shadow-lg overflow-x-auto">
      <table class="w-full text-left min-w-[700px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('name')">
              <div class="flex items-center">
                Produk
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="name" />
              </div>
            </th>
            <th class="py-3 px-4 cursor-pointer" @click="sortBy('price')">
              <div class="flex items-center">
                Harga
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="price" />
              </div>
            </th>
            <th class="py-3 px-4 cursor-pointer text-center" @click="sortBy('totalStock')">
              <div class="flex items-center justify-center">
                {{ authStore.user?.role === 'admin' ? 'Total Stok' : 'Stok di Lokasi' }}
                <SortArrows :sortKey="sortKey" :sortDirection="sortDirection" currentKey="totalStock" />
              </div>
            </th>
            <th class="py-3 px-4 text-center">{{ authStore.user?.role === 'manager' ? 'Status Request' : 'Aksi' }}</th>
            <th v-if="authStore.user?.role === 'manager'" class="py-3 px-4 text-center" >Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="sortedProducts.length === 0">
            <td :colspan="authStore.user?.role === 'manager' ? 5 : 4" class="text-center py-10 text-gray-500">
              {{ authStore.user?.role === 'manager' ? 'Tidak ada produk yang memiliki stok di lokasi Anda.' : 'Tidak ada produk ditemukan.' }}
            </td>
          </tr>
          <tr v-for="product in sortedProducts" :key="product.id" 
              @click="selectProduct(product)"
              :class="['border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/20 cursor-pointer transition-colors', { 'bg-blue-50 dark:bg-blue-900/50': selectedProduct && selectedProduct.id === product.id }]">
            
            <td class="py-4 px-4 flex items-center">
              <img :src="product.imageUrl || 'https://via.placeholder.com/40'" class="w-10 h-10 rounded-md object-cover mr-4 flex-shrink-0" :alt="product.name">
              <span class="font-semibold">{{ product.name }}</span>
            </td>
            <td class="py-4 px-4 ">{{ formatCurrency(product.price) }}</td>
            <td class="py-4 px-4 text-center">{{ product.totalStock || 0 }}</td>
            
            <td class="py-4 px-4 text-center" @click.stop> <!-- @click.stop mencegah 'selectProduct' terpicu saat mengklik tombol di dalam sel ini -->
              <!-- Tampilan Aksi untuk ADMIN -->
              <div v-if="authStore.user?.role === 'admin'" class="flex space-x-2 justify-center">
                <button @click="openProductModal(product)" class="btn-icon text-yellow-500" title="Edit Info Produk">
                  <PencilIcon class="w-5 h-5" />
                </button>
                <button @click="confirmDelete(product)" class="btn-icon text-red-500" title="Hapus Produk">
                  <TrashIcon class="w-5 h-5" />
                </button>
              </div>
              <!-- Tampilan Status untuk MANAGER -->
              <div v-else-if="authStore.user?.role === 'manager'">
                <span v-if="product.StockRequests && product.StockRequests.length > 0" 
                      class="px-2 py-1 text-xs font-semibold rounded-full capitalize" 
                      :class="getStatusClass(product.StockRequests[0].status)">
                  {{ product.StockRequests[0].status.toLowerCase() }}
                </span>
                <span v-else class="text-xs text-gray-500">-</span>
              </div>
            </td>

            <!-- Kolom Aksi Tambahan hanya untuk MANAGER -->
            <td v-if="authStore.user?.role === 'manager'" class="py-4 px-4 flex justify-center" @click.stop>
              <button @click="openRequestModal(product)" class="btn btn-secondary text-sm whitespace-nowrap">
                <PlusCircleIcon class="w-5 h-5 mr-2" />
                Request Stok
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Bagian Detail: Manajemen Stok (muncul secara kondisional) -->
    <ProductStockDetail 
      v-if="selectedProduct && authStore.user?.role === 'admin'" 
      :product="selectedProduct"
      @stock-updated="fetchProducts"
      class="mt-8"
    />
  </div>

  <!-- Modal-modal yang tersisa -->
  <ProductFormModal v-if="isProductModalOpen" :product="productToEdit" @close="closeProductModal" @saved="handleProductSave" />
  <RequestStockModal v-if="isRequestModalOpen" :product="productToEdit" @close="closeRequestModal" @request-sent="handleRequestSent" />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/store/auth.store';
import { productService } from '@/api/product.service';
import Swal from 'sweetalert2';

// Impor Komponen
import ProductFormModal from '@/components/products/ProductFormModal.vue';
import RequestStockModal from '@/components/products/RequestStockModal.vue';
import ProductStockDetail from '@/components/products/ProductStockDetail.vue';
import SortArrows from '@/components/common/SortArrows.vue';

// Impor Ikon
import { PlusIcon, PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/vue/24/outline';

// Impor Utilitas
import { formatCurrency } from '@/utils/formatters';

// State
const authStore = useAuthStore();
const backendBaseUrl = import.meta.env.VITE_API_BASE_URL.replace('/api', '');
const products = ref([]);
const loading = ref(true);
const selectedProduct = ref(null); // State untuk produk yang dipilih di tabel
const productToEdit = ref(null); // State terpisah untuk produk yang akan diedit di modal

// State Modal
const isProductModalOpen = ref(false);
const isRequestModalOpen = ref(false);

// State Sorting
const sortKey = ref('name');
const sortDirection = ref('asc');

// Computed Property untuk Sorting
const sortedProducts = computed(() => {
  return [...products.value].sort((a, b) => {
    const getNestedValue = (obj, path) => path.split('.').reduce((acc, part) => acc && acc[part], obj);
    let aValue = getNestedValue(a, sortKey.value) || '';
    let bValue = getNestedValue(b, sortKey.value) || '';
    aValue = String(aValue).toLowerCase();
    bValue = String(bValue).toLowerCase();
    if (aValue < bValue) return sortDirection.value === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection.value === 'asc' ? 1 : -1;
    return 0;
  });
});

// Fungsi-fungsi
const sortBy = (key) => {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortDirection.value = 'asc';
  }
};

const fetchProducts = async () => {
  try {
    loading.value = true;
    // Kosongkan pilihan produk saat ini setiap kali data di-refresh
    // Ini memastikan panel detail juga ikut me-refresh jika produk pertama berubah
    selectedProduct.value = null; 

    const { data } = await productService.getProducts();

    // Proses URL gambar agar menjadi URL absolut
    const processedProducts = data.map(product => {
      let finalUrl = product.imageUrl;
      if (finalUrl && !finalUrl.startsWith('http')) {
        finalUrl = finalUrl.replace('public/', '');
        finalUrl = finalUrl.startsWith('/') ? finalUrl : '/' + finalUrl;
        finalUrl = `${backendBaseUrl}${finalUrl}`;
      }
      return { ...product, imageUrl: finalUrl };
    });

    // Simpan daftar produk yang sudah diproses ke state
    products.value = processedProducts;

    // ==========================================================
    // PERUBAHAN UTAMA: Pilih produk pertama secara otomatis
    // ==========================================================
    // Jika daftar produk tidak kosong setelah fetch
    if (processedProducts.length > 0) {
      // Atur 'selectedProduct' ke item pertama dari daftar
      // Ini akan secara otomatis memicu tampilan panel 'ProductStockDetail'
      selectedProduct.value = processedProducts[0];
    }
    // ==========================================================

  } catch (error) {
    console.error("Gagal memuat produk:", error);
    Swal.fire('Error', 'Gagal memuat data produk.', 'error');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchProducts);

const selectProduct = (product) => {
  if (selectedProduct.value && selectedProduct.value.id === product.id) {
    selectedProduct.value = null;
  } else {
    selectedProduct.value = product;
  }
};

const openProductModal = (product = null) => { productToEdit.value = product ? { ...product } : null; isProductModalOpen.value = true; };
const closeProductModal = () => { isProductModalOpen.value = false; };
const handleProductSave = () => { closeProductModal(); fetchProducts(); };

const openRequestModal = (product) => { productToEdit.value = product; isRequestModalOpen.value = true; };
const closeRequestModal = () => { isRequestModalOpen.value = false; };
const handleRequestSent = () => { closeRequestModal(); fetchProducts(); Swal.fire('Terkirim!', 'Permintaan stok Anda telah dikirim.', 'success'); };

const confirmDelete = (product) => {
  if (selectedProduct.value && selectedProduct.value.id === product.id) {
      selectedProduct.value = null;
  }
  Swal.fire({
    title: 'Anda yakin?',
    text: `Produk "${product.name}" akan dihapus permanen!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Batal',
    confirmButtonText: 'Ya, hapus!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await productService.deleteProduct(product.id);
        Swal.fire('Terhapus!', 'Produk berhasil dihapus.', 'success');
        fetchProducts();
      } catch (error) {
        Swal.fire('Gagal!', error.response?.data?.message || 'Gagal menghapus produk.', 'error');
      }
    }
  });
};

const getStatusClass = (status) => {
  return {
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300': status === 'PENDING',
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300': status === 'APPROVED',
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300': status === 'REJECTED',
  };
};
</script>

<style scoped>
.btn { @apply flex items-center font-bold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-colors; }
.btn-primary { @apply bg-light-primary text-white dark:bg-dark-primary; }
.btn-secondary { @apply bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200; }
.btn-icon { @apply p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors; }
</style>