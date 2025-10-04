<template>
  <div class="bg-light-base-100 dark:bg-dark-base-200 p-6 rounded-3xl shadow-2xl h-full flex flex-col">
    <h2 class="text-2xl font-extrabold border-b border-gray-300 dark:border-gray-700 pb-3 mb-4">Keranjang</h2>

    <!-- Daftar Item -->
    <div class="flex-grow overflow-y-auto pr-2 custom-scrollbar">
      
      <!-- ========================================================== -->
      <!-- BAGIAN BARU: ALERT PROMO                                     -->
      <!-- ========================================================== -->
      <div v-if="promoAlerts.length > 0" class="mb-4 space-y-2">
        <div v-for="alert in promoAlerts" :key="alert.id" class="p-3 rounded-lg bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 text-xs font-semibold flex items-center gap-2">
          <InformationCircleIcon class="w-5 h-5 flex-shrink-0" />
          <span>{{ alert.message }}</span>
        </div>
      </div>
      <!-- ========================================================== -->

      <div v-if="cartStore.items.length === 0" class="text-center text-gray-500 py-12">
        <ShoppingCartIcon class="w-16 h-16 mx-auto mb-3 text-gray-400 dark:text-gray-600" />
        <p>Keranjang kosong. Mulai pilih produk!</p>
      </div>
      <ul v-else class="space-y-4">
        <li v-for="item in cartStore.items" :key="item.id" class="flex items-center justify-between p-3 rounded-xl bg-light-base-200 dark:bg-dark-base-100 shadow-sm border border-gray-200 dark:border-gray-800">
          
          <div class="flex-1 min-w-0 pr-2">
            <p class="font-bold truncate">{{ item.name }}</p>
            <p class="text-xs font-semibold text-light-primary dark:text-dark-accent mt-0.5">
              {{ formatCurrency(item.price * item.quantity) }}
            </p>
          </div>
          
          <div class="flex items-center space-x-2">
            <input 
              type="number" 
              :value="item.quantity"
              @change="updateQty(item, $event)"
              min="1"
              class="w-14 text-center py-1 bg-transparent border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-accent custom-number-input">
            
            <button @click="cartStore.removeItem(item.id)" class="p-1 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900 transition-colors">
              <TrashIcon class="w-5 h-5"/>
            </button>
          </div>
        </li>
      </ul>
    </div>

    <!-- Total dan Tombol Bayar -->
    <div class="border-t border-gray-300 dark:border-gray-700 pt-4 mt-6">
      <div class="flex justify-between font-extrabold text-2xl mb-4">
        <span>Total</span>
        <span class="text-light-primary dark:text-dark-accent">{{ formatCurrency(cartStore.cartTotal) }}</span>
      </div>
      <button 
        @click="openPaymentModal"
        :disabled="cartStore.items.length === 0"
        class="w-full bg-light-primary dark:bg-dark-primary text-white font-bold py-3 px-4 rounded-xl text-lg hover:bg-opacity-80 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-colors">
        Bayar Sekarang
      </button>
      <button 
        v-if="cartStore.items.length > 0"
        @click="clearConfirmation"
        class="w-full mt-2 bg-transparent text-red-500 border border-red-500 font-semibold py-2 px-4 rounded-xl text-sm hover:bg-red-50 dark:hover:bg-red-900/50 transition-colors">
        Kosongkan Keranjang
      </button>
    </div>
  </div>

  <!-- Modal Pembayaran -->
  <PaymentModal
    v-if="isPaymentModalOpen"
    :total-amount="cartStore.cartTotal"
    @close="isPaymentModalOpen = false"
    @payment-confirmed="processTransaction"
  />
</template>

<script setup>
import { ref, computed } from 'vue'; // Pastikan 'computed' diimpor
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/utils/formatters';
import { TrashIcon, ShoppingCartIcon, InformationCircleIcon } from '@heroicons/vue/24/outline'; // Impor Ikon Baru
import { transactionService } from '@/api/transaction.service';
import Swal from 'sweetalert2';
import PaymentModal from './PaymentModal.vue';

const cartStore = useCartStore();
const isPaymentModalOpen = ref(false);

// ==========================================================
// BAGIAN BARU: COMPUTED PROPERTY UNTUK ALERT PROMO
// ==========================================================
const promoAlerts = computed(() => {
  const alerts = [];
  if (!cartStore.items) return alerts; // Pengaman jika items tidak ada
  
  for (const item of cartStore.items) {
    // Cek apakah item memiliki data promo yang valid
    if (item.Promotions && Array.isArray(item.Promotions) && item.Promotions.length > 0) {
      const promo = item.Promotions[0]; // Ambil promo aktif pertama

      if (promo.type === 'BUY_X_GET_Y_FREE' && item.quantity < promo.buyQuantity) {
        const needed = promo.buyQuantity - item.quantity;
        alerts.push({
          id: item.id,
          message: `Tambah ${needed} ${item.name} lagi untuk dapat gratis ${promo.getQuantity}!`
        });
      }
    }
  }
  return alerts;
});

const openPaymentModal = () => {
  if (cartStore.items.length > 0) {
    isPaymentModalOpen.value = true;
  }
};

const updateQty = (item, event) => {
  const newQuantity = parseInt(event.target.value);
  // Panggil action dari cartStore untuk update kuantitas
  cartStore.updateQuantity({ productId: item.id, quantity: newQuantity });
};

const clearConfirmation = () => {
    Swal.fire({
        title: 'Kosongkan Keranjang?',
        text: "Semua item akan dihapus dari keranjang.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonText: 'Batal',
        confirmButtonText: 'Ya, Kosongkan!',
        background: '#1E293B', // Contoh warna tema gelap
        color: '#E5E7EB'
    }).then((result) => {
        if (result.isConfirmed) {
            // Panggil action dari cartStore untuk mengosongkan keranjang
            cartStore.clearCart();
        }
    });
};

const processTransaction = async (paymentData) => {
  // paymentData adalah objek: { method: '...', applyDiscounts: ... }
  isPaymentModalOpen.value = false;

  const payload = {
    cartItems: cartStore.items.map(item => ({
      productId: item.id,
      quantity: item.quantity
    })),
    paymentMethod: paymentData.method,
    applyDiscounts: paymentData.applyDiscounts
  };

  try {
    Swal.fire({
      title: 'Memproses Transaksi...',
      didOpen: () => Swal.showLoading(),
      background: '#1E293B',
      color: '#E5E7EB'
    });

    const { data } = await transactionService.createTransaction(payload);

    Swal.fire({
      icon: 'success',
      title: 'Transaksi Berhasil!',
      text: `Metode: ${paymentData.method.toUpperCase()}. ID Transaksi: #${data.transaction.id}`,
      background: '#1E293B',
      color: '#E5E7EB'
    });

    cartStore.clearCart(); 

  } catch (error) {
    console.error("Gagal melakukan checkout:", error.response);
    const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Terjadi kesalahan di server.';
    Swal.fire({
      icon: 'error',
      title: 'Oops... Transaksi Gagal',
      text: `Error: ${errorMessage}`,
      background: '#1E293B',
      color: '#E5E7EB'
    });
  }
};
</script>

<style scoped>
/* (Style tidak berubah) */
.custom-number-input::-webkit-outer-spin-button,
.custom-number-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.custom-number-input {
  -moz-appearance: textfield;
  appearance: none;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #A0AEC0;
  border-radius: 4px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #475569;
}
</style>