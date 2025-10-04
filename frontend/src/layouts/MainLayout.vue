<template>
  <div class="flex h-screen bg-light-base-200 dark:bg-dark-base-100 text-light-text dark:text-dark-text overflow-hidden">
    
    <!-- ========== Sidebar Collapsible ========== -->
    <aside 
      :class="['flex-shrink-0 bg-light-base-100 dark:bg-dark-base-200 shadow-lg flex flex-col transition-all duration-300 ease-in-out', isSidebarOpen ? 'w-64' : 'w-20']"
    >
      <!-- Logo/Branding -->
      <div class="flex items-center h-16 px-6 mb-4">
        <span v-show="isSidebarOpen" class="text-2xl font-bold text-light-primary dark:text-dark-accent">Es Teh Suargo</span>
        <svg v-show="!isSidebarOpen" class="w-8 h-8 text-light-primary dark:text-dark-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12M3.75 3h16.5M3.75 3v16.5M16.5 3c.804 0 1.5.832 1.5 2.25v9.75A2.25 2.25 0 0115.75 17.25h-5.25v-1.5h5.25a.75.75 0 00.75-.75V5.25a.75.75 0 00-.75-.75H9v-1.5h7.5z" />
        </svg>
      </div>

      <!-- Navigasi Menu -->
       <nav class="flex-grow px-4">
        <ul class="space-y-2">

          <!-- Item Navigasi: Dashboard -->
          <li>
            <router-link to="/" class="nav-item group" active-class="router-link-exact-active" title="Dashboard">
              <ChartBarIcon class="nav-icon" />
              <span class="nav-text">Dashboard</span>
            </router-link>
          </li>
          
          <!-- Item Navigasi: Kasir -->
          <li v-if="authStore.user?.role === 'kasir'">
            <router-link to="/kasir" class="nav-item group" active-class="router-link-exact-active" title="Kasir (POS)">
              <CalculatorIcon class="nav-icon" />
              <span class="nav-text">Kasir</span>
            </router-link>
          </li>

          <!-- Item Navigasi: Produk -->
          <li v-if="authStore.user?.role === 'admin' || authStore.user?.role === 'manager'">
            <router-link to="/products" class="nav-item group" active-class="router-link-exact-active" title="Produk">
              <ArchiveBoxIcon class="nav-icon" />
              <span class="nav-text">Produk</span>
            </router-link>
          </li>
          <li v-if="authStore.user?.role === 'admin'">
            <router-link to="/promotions" class="nav-item group" active-class="router-link-exact-active" title="Manajemen Promo">
              <TagIcon class="nav-icon" />
              <span class="nav-text">Promo</span>
            </router-link>
          </li>

          <!-- Item Navigasi: Transaksi -->
          <li v-if="authStore.user?.role === 'admin' || authStore.user?.role === 'manager'">
            <router-link to="/transactions" class="nav-item group" active-class="router-link-exact-active" title="Riwayat Transaksi">
              <ClipboardDocumentListIcon class="nav-icon" />
              <span class="nav-text">Transaksi</span>
            </router-link>
          </li>

          <!-- Item Navigasi: Pengguna -->
          <li v-if="authStore.user?.role === 'admin'">
             <router-link to="/users" class="nav-item group" active-class="router-link-exact-active" title="Pengguna">
              <UserGroupIcon class="nav-icon" />
              <span class="nav-text">Pengguna</span>
            </router-link>
          </li>

          <!-- Item Navigasi: Lokasi -->
          <li v-if="authStore.user?.role === 'admin'">
            <router-link to="/locations" class="nav-item group" active-class="router-link-exact-active" title="Manajemen Lokasi">
              <MapPinIcon class="nav-icon" />
              <span class="nav-text">Lokasi</span>
            </router-link>
          </li>

          <!-- Item Navigasi: Riwayat Produk -->
          <li v-if="authStore.user?.role === 'admin'">
            <router-link to="/product-history" class="nav-item group" active-class="router-link-exact-active" title="Riwayat Produk">
              <ClockIcon class="nav-icon" />
              <span class="nav-text">Riwayat Produk</span>
            </router-link>
          </li>
          <li v-if="authStore.user?.role === 'admin'">
              <router-link to="/stock-requests" class="nav-item group" active-class="router-link-exact-active" title="Permintaan Stok">
                <InboxStackIcon class="nav-icon" />
                <span class="nav-text">Permintaan Stok</span>
              </router-link>
            </li>
        </ul>
      </nav>
    </aside>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- ========== Navbar ========== -->
      <header class="bg-light-base-100 dark:bg-dark-base-200 p-4 shadow-md flex justify-between items-center h-16 flex-shrink-0">
        <!-- Tombol Hamburger -->
        <button @click="isSidebarOpen = !isSidebarOpen" class="p-2 rounded-full hover:bg-light-base-200 dark:hover:bg-dark-base-100">
          <Bars3Icon class="w-6 h-6" />
        </button>

        <!-- Grup Tombol Kanan -->
        <div class="flex items-center space-x-4">
          <!-- Tombol Toggle Theme -->
          <button @click="themeStore.toggleTheme" class="p-2 rounded-full hover:bg-light-base-200 dark:hover:bg-dark-base-100">
            <SunIcon v-if="themeStore.theme === 'light'" class="w-6 h-6" />
            <MoonIcon v-else class="w-6 h-6" />
          </button>
          
          <!-- Menu Profil Pengguna dengan Dropdown -->
          <div class="relative" ref="profileMenuRef">
            <!-- Tombol Pemicu -->
            <button @click="isProfileMenuOpen = !isProfileMenuOpen" class="flex items-center space-x-3">
              <span class="font-semibold hidden sm:inline">{{ authStore.user?.name }}</span>
              <img v-if="authStore.user?.profilePictureUrl" :src="authStore.user.profilePictureUrl" class="w-10 h-10 rounded-full object-cover dark:bg-dark-base-200">
              <div v-else class="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary flex items-center justify-center text-white font-bold">
                {{ authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : '?' }}
              </div>
            </button>

            <!-- Konten Dropdown -->
            <transition
              enter-active-class="transition ease-out duration-100"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-75"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <div v-if="isProfileMenuOpen" class="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg py-1 bg-light-base-100 dark:bg-dark-base-200 ring-1 ring-black ring-opacity-5 focus:outline-none">
                <div class="px-4 py-3 border-b dark:bg-dark-base-200 dark:border-gray-700">
                  <p class="text-sm font-semibold">Masuk sebagai</p>
                  <p class="text-sm font-medium text-gray-900 dark:text-gray-200 truncate">{{ authStore.user?.email }}</p>
                </div>
                <!-- PERBAIKAN 1: Tambahkan kelas 'group' -->
                <router-link to="/profile" @click="isProfileMenuOpen = false" class="dropdown-item group">
                  <UserCircleIcon class="dropdown-icon" />
                  Profil Saya
                </router-link>
                <!-- PERBAIKAN 1: Tambahkan kelas 'group' -->
                <button @click="handleLogout" class="w-full text-left dropdown-item group text-red-600 dark:text-red-400">
                  <ArrowLeftOnRectangleIcon class="dropdown-icon" />
                  Logout
                </button>
              </div>
            </transition>
          </div>
        </div>
      </header>
      
      <!-- Konten Utama -->
      <main class="flex-1 overflow-x-hidden overflow-y-auto p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useThemeStore } from '@/store/theme.store';
import { useAuthStore } from '@/store/auth.store';
import { useClickOutside } from '@/composables/useClickOutside';
import { 
  ChartBarIcon, CalculatorIcon, ArchiveBoxIcon, UserGroupIcon, 
  SunIcon, MoonIcon, UserCircleIcon, ArrowLeftOnRectangleIcon, Bars3Icon,  ClipboardDocumentListIcon, ClockIcon, MapPinIcon, InboxStackIcon
} from '@heroicons/vue/24/outline';
import { TagIcon } from '@heroicons/vue/24/outline';

const themeStore = useThemeStore();
const authStore = useAuthStore();

const isSidebarOpen = ref(true);
const isProfileMenuOpen = ref(false);
const profileMenuRef = ref(null); 

useClickOutside(profileMenuRef, () => {
  isProfileMenuOpen.value = false;
});

const handleLogout = () => {
    isProfileMenuOpen.value = false;
    authStore.logout();
}
</script>

<style scoped>
/* 1. Style untuk link yang sedang AKTIF (Halaman saat ini) */
.router-link-exact-active .nav-icon,
.router-link-exact-active .nav-text {
  @apply text-light-primary dark:text-dark-accent font-semibold;
}

/* 2. Style untuk item navigasi saat KURSOR DIARAHKAN (HOVER) */
.nav-item:hover {
  @apply bg-light-primary text-white dark:bg-dark-primary;
}
.nav-item:hover .nav-icon,
.nav-item:hover .nav-text {
  /* Saat hover, pastikan semuanya menjadi putih */
  @apply text-white;
}

/* 3. Base style untuk item navigasi sidebar (tidak perlu diubah) */
.nav-item {
  @apply flex items-center p-2 rounded-lg w-full overflow-hidden transition-colors duration-200;
}

/* ========================================================== */
/* PERBAIKAN DI SINI                                          */
/* ========================================================== */

/* 4. Style DEFAULT untuk ikon di sidebar */
/* Hapus text-gray-500 dan tambahkan text-light-text sehingga warnanya mengikuti warna teks utama */
.nav-icon {
  @apply w-6 h-6 flex-shrink-0 text-light-text dark:text-dark-text group-hover:text-light-primary dark:group-hover:text-dark-accent transition-colors duration-200;
}

/* 5. Style DEFAULT untuk teks di sidebar */
/* Pastikan teksnya juga menggunakan warna standar */
.nav-text {
  @apply ml-3 font-medium whitespace-nowrap transition-all duration-200 ease-in-out opacity-100 text-light-text dark:text-dark-text;
}
aside[class*="w-20"] .nav-text {
  @apply opacity-0;
}

/* 6. Aturan untuk dropdown (tidak perlu diubah) */
.dropdown-item {
  @apply flex items-center px-4 py-2 text-sm text-light-text dark:text-dark-text hover:bg-light-base-200 dark:hover:bg-dark-base-100;
}
.dropdown-icon {
  @apply w-5 h-5 mr-3 text-gray-400 group-hover:text-light-primary dark:group-hover:text-dark-accent transition-colors duration-200;
}
</style>