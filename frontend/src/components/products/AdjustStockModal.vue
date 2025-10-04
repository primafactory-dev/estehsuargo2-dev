<template>
  <div class="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-sm p-6 m-4">
      <h3 class="text-xl font-bold mb-4">{{ title }}</h3>
      
      <form @submit.prevent="submitAdjustment">
        <!-- Dropdown Lokasi (hanya untuk menambah stok baru) -->
        <div v-if="!inventory" class="mb-6">
          <label class="block mb-1 font-medium">Pilih Lokasi</label>
          <select v-model="form.locationId" class="form-input" required>
            <option disabled :value="null">-- Pilih Lokasi --</option>
            <option v-for="loc in availableLocations" :key="loc.id" :value="loc.id">
              {{ loc.name }}
            </option>
          </select>
        </div>

        <!-- ========================================================== -->
        <!-- INPUT ANGKA MODERN DENGAN TOMBOL +/-                       -->
        <!-- ========================================================== -->
        <div class="mb-4">
          <label class="block mb-1 font-medium text-center">Jumlah Penyesuaian</label>
          <div class="flex items-center justify-center gap-4 mt-2">
            <!-- Tombol Minus -->
            <button type="button" @click="adjustQuantity(-1)" class="stepper-btn-modern">
              <MinusIcon class="w-6 h-6" />
            </button>
            
            <!-- Input Angka -->
            <input 
              v-model.number="form.quantity" 
              type="number" 
              class="w-24 text-center font-bold text-3xl bg-transparent focus:outline-none custom-number-input"
              placeholder="0"
              required>
            
            <!-- Tombol Plus -->
            <button type="button" @click="adjustQuantity(1)" class="stepper-btn-modern">
              <PlusIcon class="w-6 h-6" />
            </button>
          </div>
          <p class="text-xs text-gray-500 mt-2 text-center" v-if="inventory">Gunakan +/- untuk menambah/mengurangi stok saat ini.</p>
          <p class="text-xs text-gray-500 mt-2 text-center" v-else>Masukkan jumlah stok awal untuk lokasi baru ini.</p>
        </div>
        <!-- ========================================================== -->

        <div class="mt-8 flex justify-end space-x-4">
          <button type="button" @click="$emit('close')" class="px-6 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 font-semibold hover:bg-opacity-80">
            Batal
          </button>
          <button type="submit" :disabled="isSaving" class="px-6 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-bold hover:bg-opacity-80 disabled:opacity-50">
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { inventoryService } from '@/api/inventory.service';
import Swal from 'sweetalert2';
import { PlusIcon, MinusIcon } from '@heroicons/vue/24/solid';

const props = defineProps({
  product: Object,
  inventory: Object,
  allLocations: Array,
  locationsInUse: Array,
});
const emit = defineEmits(['close', 'saved']);

const form = ref({
  locationId: props.inventory?.locationId || null,
  // Saat menambah lokasi baru, jumlahnya harus diisi, bukan 0
  // Saat mengedit, penyesuaiannya dimulai dari 0
  quantity: props.inventory ? 0 : null, 
});
const isSaving = ref(false);

const adjustQuantity = (amount) => {
    const currentValue = Number(form.value.quantity) || 0;
    form.value.quantity = currentValue + amount;
};

const title = computed(() => {
  return props.inventory ? `Sesuaikan Stok di ${props.inventory.Location.name}` : `Tambah Stok di Lokasi Baru`;
});
const availableLocations = computed(() => {
    if (props.inventory) return [];
    return props.allLocations.filter(loc => !props.locationsInUse.includes(loc.id));
});

const submitAdjustment = async () => {
    if (form.value.quantity === 0 && props.inventory) {
        Swal.fire('Informasi', 'Anda tidak memasukkan nilai penyesuaian.', 'info');
        return;
    }
    if (!form.value.quantity && !props.inventory) {
        Swal.fire('Input Salah', 'Jumlah stok awal tidak boleh kosong.', 'warning');
        return;
    }

    isSaving.value = true;
    try {
        if (props.inventory) { // Mode Penyesuaian
            await inventoryService.adjustStock({
                productId: props.product.id,
                locationId: props.inventory.locationId,
                quantity: form.value.quantity,
            });
        } else { // Mode Tambah ke Lokasi Baru
            await inventoryService.addStockToNewLocation({
                productId: props.product.id,
                locationId: form.value.locationId,
                quantity: form.value.quantity,
            });
        }
        Swal.fire('Sukses!', 'Stok berhasil diperbarui.', 'success');
        emit('saved');
    } catch (error) {
        Swal.fire('Gagal!', error.response?.data?.message || 'Gagal menyesuaikan stok.', 'error');
    } finally {
        isSaving.value = false;
    }
};
</script>

<style scoped>
.form-input { 
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none;
}
/* Style BARU untuk tombol +/- modern */
.stepper-btn-modern {
  @apply w-12 h-12 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200
  hover:bg-light-primary hover:text-white dark:hover:bg-dark-primary
  transition-all duration-200 transform active:scale-90;
}
/* Menghilangkan panah bawaan input number */
input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type='number'] {
  -moz-appearance: textfield;
  appearance: none;
}
</style>