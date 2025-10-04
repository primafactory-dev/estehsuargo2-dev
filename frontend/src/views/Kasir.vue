<template>
  <div class="h-full flex flex-col md:flex-row gap-6">
    <!-- Kolom Kiri: Daftar Produk -->
    <div class="w-full md:w-3/5 lg:w-2/3">
      <h1 class="text-3xl font-bold mb-4">Pilih Produk</h1>
      <div v-if="loading" class="text-center p-10">Memuat produk...</div>
      <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pr-2" style="max-height: 75vh;">
        <!-- Kirim 'processedProducts' ke ProductCard -->
        <ProductCard v-for="product in processedProducts" :key="product.id" :product="product" />
      </div>
    </div>

    <!-- Kolom Kanan: Keranjang Belanja -->
    <div class="w-full md:w-2/5 lg:w-1/3">
       <ShoppingCart />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'; // Tambahkan computed
import { productService } from '@/api/product.service';
import ProductCard from '@/components/kasir/ProductCard.vue';
import ShoppingCart from '@/components/kasir/ShoppingCart.vue';

const products = ref([]);
const loading = ref(true);
const backendBaseUrl = import.meta.env.VITE_API_BASE_URL.replace('/api', '');

// --- PERBAIKAN UTAMA DI SINI ---
// Buat computed property untuk memproses data sebelum ditampilkan
const processedProducts = computed(() => {
  return products.value.map(product => {
    // 1. Perbaiki URL Gambar
    let finalUrl = product.imageUrl;
    if (finalUrl && !finalUrl.startsWith('http')) {
      finalUrl = finalUrl.replace('public/', '');
      finalUrl = finalUrl.startsWith('/') ? finalUrl : '/' + finalUrl;
      finalUrl = `${backendBaseUrl}${finalUrl}`;
    }

    // 2. Petakan 'totalStock' ke 'stock' agar komponen anak tidak perlu diubah
    return {
      ...product,
      imageUrl: finalUrl,
      stock: product.totalStock // <-- KUNCI PERBAIKAN STOK
    };
  });
});

onMounted(async () => {
  try {
    loading.value = true;
    const { data } = await productService.getProducts();
    products.value = data; // Simpan data mentah
  } catch (error) {
    console.error("Gagal memuat produk:", error);
  } finally {
    loading.value = false;
  }
});
</script>