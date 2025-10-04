<template>
  <div class="fixed inset-0 bg-black bg-opacity-60 z-40" @click="$emit('close')"></div>
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-2xl shadow-xl w-full max-w-md p-6 m-4">
      <h2 class="text-2xl font-bold mb-2">Konfirmasi Pembayaran</h2>
      <p class="text-gray-500 dark:text-gray-400 mb-4">Total Belanja: <span class="font-bold text-lg">{{ formatCurrency(totalAmount) }}</span></p>

      <div class="space-y-3">
        <h3 class="font-semibold">Pilih Metode Pembayaran:</h3>
        <!-- Pilihan Cash -->
        <button 
          @click="selectedMethod = 'cash'"
          :class="['payment-option', { 'payment-option-active': selectedMethod === 'cash' }]">
          <CurrencyDollarIcon class="w-8 h-8" />
          <span class="font-bold text-lg">Cash</span>
        </button>
        <!-- Pilihan QRIS -->
        <button 
          @click="selectedMethod = 'qris'"
          :class="['payment-option', { 'payment-option-active': selectedMethod === 'qris' }]">
          <QrCodeIcon class="w-8 h-8" />
          <span class="font-bold text-lg">QRIS</span>
        </button>
      </div>
      <div class="mt-4">
        <label class="flex items-center space-x-3 cursor-pointer">
          <input type="checkbox" v-model="applyDiscounts" class="w-5 h-5 rounded text-light-primary focus:ring-light-primary">
          <span class="font-semibold">Terapkan Diskon Produk</span>
        </label>
      </div>

      <!-- Tombol Aksi -->
      <div class="mt-6 flex justify-end space-x-4">
        <button @click="$emit('close')" class="px-6 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 font-semibold hover:bg-opacity-80">
          Batal
        </button>
        <button @click="confirmPayment" class="px-6 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-bold hover:bg-opacity-80">
          Proses Pembayaran
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { formatCurrency } from '@/utils/formatters';
import { CurrencyDollarIcon, QrCodeIcon } from '@heroicons/vue/24/outline';

defineProps({
  totalAmount: Number,
});

const emit = defineEmits(['close', 'payment-confirmed']);

const selectedMethod = ref('cash'); // Default pilihan

const applyDiscounts = ref(false); 

const confirmPayment = () => {
  // Kirim event dengan objek yang berisi metode DAN status diskon
  emit('payment-confirmed', { 
    method: selectedMethod.value, 
    applyDiscounts: applyDiscounts.value 
  });
};





</script>

<style scoped>
.payment-option {
  @apply w-full flex items-center gap-4 p-4 rounded-lg border-2 border-gray-300 dark:border-gray-600 transition-all duration-200;
}
.payment-option-active {
  @apply border-light-primary dark:border-dark-accent bg-light-primary/10 dark:bg-dark-accent/10;
}
</style>