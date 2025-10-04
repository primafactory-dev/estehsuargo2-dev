<template>
  <div 
    @click="addItemToCart"
    :class="['bg-light-base-100 dark:bg-dark-base-200 rounded-xl shadow-lg p-3 transition-all duration-300 flex flex-col overflow-hidden border border-transparent', 
             canAddToCart ? 'cursor-pointer transform hover:scale-[1.03] hover:border-light-primary dark:hover:border-dark-accent' : 'opacity-50 cursor-not-allowed']">
    
    <div class="relative w-full h-32 mb-2">
      <img :src="product.imageUrl || 'https://via.placeholder.com/150'" :alt="product.name" class="w-full h-full object-cover rounded-lg">
      <span :class="['absolute top-1 left-1 px-2 py-1 text-xs font-semibold rounded-full z-10', product.stock > 0 ? 'bg-light-primary text-white dark:bg-dark-accent' : 'bg-red-500 text-white']">
        {{ product.stock > 0 ? 'Stok: ' + product.stock : 'HABIS' }}
      </span>
      <span v-if="hasActivePromo" class="absolute top-1 right-1 px-2 py-1 text-xs font-semibold rounded-full z-10 bg-yellow-400 text-yellow-900 animate-pulse">
          Promo!
        </span>
    </div>
    
    <div class="flex-grow flex flex-col justify-between">
      <h3 class="font-bold text-base truncate">{{ product.name }}</h3>
      <p class="text-sm font-extrabold text-light-primary dark:text-dark-accent mt-1">
        {{ formatCurrency(product.price) }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'; // Impor computed
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/utils/formatters';
import Swal from 'sweetalert2'; // Impor Swal untuk notifikasi

const props = defineProps({
  product: Object
});

const cartStore = useCartStore();

// --- LOGIKA UTAMA PERBAIKAN DI SINI ---

// 1. Buat computed property untuk mengecek apakah item bisa ditambahkan
const canAddToCart = computed(() => {
  if (props.product.stock <= 0) {
    return false; // Stok fisik habis
  }
  const itemInCart = cartStore.items.find(item => item.id === props.product.id);
  if (itemInCart && itemInCart.quantity >= props.product.stock) {
    return false; // Jumlah di keranjang sudah sama dengan stok fisik
  }
  return true;
});
const hasActivePromo = computed(() => {
  return props.product.Promotions && Array.isArray(props.product.Promotions) && props.product.Promotions.length > 0;
});

// 2. Perbarui fungsi addItemToCart
const addItemToCart = () => {
  if (!canAddToCart.value) {
    // Beri notifikasi ke kasir jika stok tidak cukup
    Swal.fire({
        icon: 'warning',
        title: 'Stok Tidak Cukup!',
        text: `Stok untuk ${props.product.name} sudah habis atau semua sudah ada di keranjang.`,
        toast: true,
        position: 'center',
        showConfirmButton: false,
        timer: 3000
    });
    return;
  }
  cartStore.addItem(props.product);
};
</script>