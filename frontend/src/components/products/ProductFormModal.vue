<template>
  <!-- Modal Backdrop -->
  <div class="fixed inset-0 bg-black bg-opacity-50 z-40" @click="$emit('close')"></div>

  <!-- Modal Dialog -->
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="bg-light-base-100 dark:bg-dark-base-200 rounded-lg shadow-xl w-full max-w-lg p-6 m-4">
      <h2 class="text-2xl font-bold mb-4">{{ isEditing ? 'Edit Produk' : 'Tambah Produk Baru' }}</h2>
      
      <form @submit.prevent="saveProduct">
        <div class="space-y-4">
          <!-- Nama Produk -->
          <div>
            <label class="block mb-1 font-medium">Nama Produk</label>
            <input v-model="form.name" type="text" class="form-input" required>
          </div>
          
          <!-- Gambar Produk -->
          <div>
            <label class="block mb-1 font-medium">Gambar Produk</label>
            <input @change="handleImageUpload" type="file" accept="image/*" class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300 dark:hover:file:bg-blue-800">
            <div v-if="imagePreviewUrl || form.imageUrl" class="mt-2">
              <img :src="imagePreviewUrl || form.imageUrl" class="w-24 h-24 rounded-md object-cover">
            </div>
          </div>
          
          <!-- Harga -->
          <div>
            <label class="block mb-1 font-medium">Harga Dasar</label>
            <input v-model="form.price" type="number" step="100" class="form-input" required>
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="block mb-1 font-medium">Deskripsi</label>
            <textarea v-model="form.description" rows="3" class="form-input"></textarea>
          </div>
        </div>

        <!-- Tombol Aksi -->
        <div class="mt-6 flex justify-end space-x-4">
          <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-opacity-80">
            Batal
          </button>
          <button type="submit" :disabled="isSaving" class="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-bold hover:bg-opacity-80 disabled:opacity-50">
            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { productService } from '@/api/product.service';
import Swal from 'sweetalert2';

const props = defineProps({
  product: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'saved']);

const form = ref({});
const imageFile = ref(null);
const imagePreviewUrl = ref('');
const isSaving = ref(false);

const isEditing = computed(() => !!props.product);

// Inisialisasi form berdasarkan props
watch(() => props.product, (newVal) => {
  if (newVal) {
    // Mode Edit: Isi form dengan data yang ada
    form.value = { 
      id: newVal.id,
      name: newVal.name,
      description: newVal.description || '',
      price: newVal.price,
      imageUrl: newVal.imageUrl,
      // Stok dan diskon tidak diikutkan lagi
    };
  } else {
    // Mode Tambah Baru: Form kosong
    form.value = { 
      name: '', 
      description: '', 
      price: 0, 
      imageUrl: '' 
    };
  }
  imageFile.value = null;
  imagePreviewUrl.value = '';
}, { immediate: true });

const handleImageUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    imageFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => { imagePreviewUrl.value = e.target.result; };
    reader.readAsDataURL(file);
  }
};

const saveProduct = async () => {
  isSaving.value = true;
  
  const formData = new FormData();
  // Hanya tambahkan field yang relevan ke formData
  formData.append('name', form.value.name);
  formData.append('price', form.value.price);
  formData.append('description', form.value.description || '');

  if (imageFile.value) {
    formData.append('image', imageFile.value);
  }

  try {
    if (isEditing.value) {
      await productService.updateProduct(props.product.id, formData);
    } else {
      await productService.createProduct(formData);
    }
    Swal.fire('Sukses!', `Produk berhasil ${isEditing.value ? 'diperbarui' : 'disimpan'}.`, 'success');
    emit('saved');
  } catch (error) {
    Swal.fire('Gagal!', error.response?.data?.message || 'Terjadi kesalahan.', 'error');
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-transparent focus:outline-none focus:ring-1 focus:ring-light-primary focus:border-light-primary dark:focus:ring-dark-primary dark:focus:border-dark-primary;
}
</style>