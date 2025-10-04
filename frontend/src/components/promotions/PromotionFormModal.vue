<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 z-40" @click="$emit('close')"></div>
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-lg p-6 m-4">
      <h2 class="text-2xl font-bold mb-4">{{ isEditing ? 'Edit Promo' : 'Tambah Promo Baru' }}</h2>
      
      <form @submit.prevent="savePromo" class="space-y-4">
        <div>
          <label class="block mb-1 font-medium">Nama Promo</label>
          <input v-model="form.name" type="text" class="form-input" required placeholder="Cth: Promo Es Teh Merdeka">
        </div>
        
        <div>
          <label class="block mb-1 font-medium">Produk Terkait</label>
          <select v-model="form.productId" class="form-input" required>
            <option disabled :value="null">-- Pilih Produk --</option>
            <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
          </select>
        </div>

        <div>
            <label class="block mb-1 font-medium">Tipe Promo</label>
            <select v-model="form.type" class="form-input" required>
                <option value="BUY_X_GET_Y_FREE">Beli X, Gratis Y</option>
            </select>
        </div>

        <!-- Opsi spesifik untuk 'BUY_X_GET_Y_FREE' -->
        <div v-if="form.type === 'BUY_X_GET_Y_FREE'" class="grid grid-cols-2 gap-4">
            <div>
                <label class="block mb-1 font-medium">Jumlah Beli (X)</label>
                <input v-model.number="form.buyQuantity" type="number" min="1" class="form-input" required>
            </div>
            <div>
                <label class="block mb-1 font-medium">Jumlah Gratis (Y)</label>
                <input v-model.number="form.getQuantity" type="number" min="1" class="form-input" required>
            </div>
        </div>

        <div class="flex items-center">
            <input v-model="form.isActive" type="checkbox" id="isActive" class="h-4 w-4 rounded text-light-primary focus:ring-light-primary">
            <label for="isActive" class="ml-2 block text-sm">Aktifkan promo ini</label>
        </div>

        <div class="mt-6 flex justify-end space-x-4">
          <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-opacity-80">Batal</button>
          <button type="submit" :disabled="isSaving" class="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-bold hover:bg-opacity-80 disabled:opacity-50">
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import { promotionService } from '@/api/promotion.service';
import { productService } from '@/api/product.service';
import Swal from 'sweetalert2';

const props = defineProps({ promo: Object });
const emit = defineEmits(['close', 'saved']);

const form = ref({});
const isSaving = ref(false);
const isEditing = computed(() => !!props.promo);
const products = ref([]);

onMounted(async () => {
    try {
        const { data } = await productService.getProducts();
        products.value = data;
    } catch (error) {
        console.error("Gagal memuat produk untuk form promo.");
    }
});

watch(() => props.promo, (newVal) => {
  if (newVal) {
    form.value = { ...newVal };
  } else {
    form.value = { 
        name: '', 
        productId: null,
        type: 'BUY_X_GET_Y_FREE',
        buyQuantity: 0,
        getQuantity: 0,
        isActive: true 
    };
  }
}, { immediate: true });

const savePromo = async () => {
  // Validasi sederhana
  if (form.value.buyQuantity <= 0 || form.value.getQuantity <= 0) {
      Swal.fire('Input Salah', 'Jumlah Beli dan Jumlah Gratis harus lebih besar dari 0.', 'warning');
      return;
  }

  isSaving.value = true;
  try {
    // Siapkan payload, hapus properti yang tidak perlu dikirim
    const payload = { ...form.value };
    if (isEditing.value) {
        delete payload.Product; // Hapus data relasi sebelum mengirim
    }

    if (isEditing.value) {
      await promotionService.updatePromotion(props.promo.id, payload);
    } else {
      await promotionService.createPromotion(payload);
    }
    Swal.fire('Sukses!', `Promo berhasil ${isEditing.value ? 'diperbarui' : 'disimpan'}.`, 'success');
    emit('saved');
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Terjadi kesalahan saat menyimpan promo.', 'error');
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-1 focus:ring-light-primary focus:border-light-primary dark:focus:ring-dark-primary dark:focus:border-dark-primary;
  /* Tambahkan warna teks eksplisit */
  @apply text-light-text dark:text-dark-text;
}

/* Kustomisasi tampilan dropdown (panah) di tema gelap */
select.form-input:dark {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
}

/* ========================================================== */
/* PERBAIKAN UTAMA: Styling untuk <option>                    */
/* ========================================================== */
select.form-input option {
    /* Atur warna untuk mode terang */
    background-color: #FFFFFF; /* light-base-100 */
    color: #111827; /* light-text */
}

.dark select.form-input option {
    /* Atur warna untuk mode gelap */
    background-color: #1E293B; /* dark-base-200 */
    color: #E5E7EB; /* dark-text */
}
/* ========================================================== */

/* (Tambahkan style lain jika perlu, misal untuk checkbox) */
input[type="checkbox"] {
  @apply h-4 w-4 rounded text-light-primary focus:ring-light-primary dark:bg-gray-700 dark:border-gray-600;
}
</style>