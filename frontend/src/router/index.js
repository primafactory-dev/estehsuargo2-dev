import { createRouter, createWebHistory } from 'vue-router';
import MainLayout from '@/layouts/MainLayout.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { useAuthStore } from '@/store/auth.store'; // <-- INI PERBAIKANNYA
import PrintLayout from '@/layouts/PrintLayout.vue';

const routes = [
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true }, // Lindungi semua rute di dalam layout ini
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { roles: ['admin', 'manager', 'kasir'] } // Semua peran bisa lihat dashboard
      },
      // ... di dalam children: [] dari MainLayout
      {
        path: 'kasir',
        name: 'Kasir',
        component: () => import('@/views/Kasir.vue'),
        meta: { roles: ['admin', 'kasir'] } // Hanya admin dan kasir
      },
      {
        path: 'products',
        name: 'ProductManagement',
        component: () => import('@/views/Products/ProductIndex.vue'),
        meta: { roles: ['admin', 'manager'] } // Hanya admin dan manager
      },
      {
      path: 'users',
      name: 'UserManagement',
      component: () => import('@/views/Users/UserIndex.vue'),
      meta: { roles: ['admin'] } // Sangat penting: HANYA admin yang bisa akses
      },
      {
        path: 'locations',
        name: 'LocationManagement',
        // Kita akan membuat file ini di langkah selanjutnya
        component: () => import('@/views/Locations/LocationIndex.vue'), 
        meta: { roles: ['admin'] } // Pastikan hanya admin yang bisa akses
      },
      {
      path: 'profile',
      name: 'Profile',
      component: () => import('@/views/Profile.vue'),
      meta: { requiresAuth: true } // Semua user yang login bisa akses
      },
      {
      path: 'transactions',
      name: 'TransactionHistory',
      component: () => import('@/views/Transactions/TransactionIndex.vue'),
      meta: { roles: ['admin', 'manager'] } // Hanya admin dan manager yang bisa lihat riwayat
      },
      // Di dalam children MainLayout
      {
        path: 'product-history',
        name: 'ProductHistory',
        component: () => import('@/views/Products/ProductHistory.vue'),
        meta: { roles: ['admin'] }
      },
      {
      path: 'stock-requests',
      name: 'StockRequestManagement',
      component: () => import('@/views/StockRequests/StockRequestIndex.vue'),
      meta: { roles: ['admin'] } // Hanya bisa diakses Admin
      },
      {
      path: 'promotions',
      name: 'PromotionManagement',
      component: () => import('@/views/Promotions/PromotionIndex.vue'),
      meta: { roles: ['admin'] } // Hanya Admin
      },
    ]
  },

  {
    path: '/print',
    component: PrintLayout,
    children: [
      {
        path: 'transactions',
        name: 'TransactionPrint',
        component: () => import('@/views/print/TransactionPrint.vue')
      }
    ]
  },
  
  {
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/Auth/Login.vue'),
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard yang sudah diperbaiki
router.beforeEach((to, from, next) => {
  // Panggil useAuthStore di dalam guard agar state selalu up-to-date
  const authStore = useAuthStore();
  
  // Periksa apakah state sudah terhidrasi (sudah membaca dari localStorage)
  // Ini adalah cara sederhana untuk menunggu Pinia.
  // Jika token ada di state, kita anggap sudah terhidrasi.
  const userIsAuthenticated = authStore.isAuthenticated;

  // --- KONDISI 1: Pengguna mencoba mengakses halaman yang dilindungi TAPI tidak login ---
  if (to.meta.requiresAuth && !userIsAuthenticated) {
    // Redirect ke halaman login.
    // Tambahkan query 'redirect' agar kita bisa mengembalikan user setelah login (opsional tapi bagus)
    return next({ name: 'Login', query: { redirect: to.fullPath } });
  }

  // --- KONDISI 2: Pengguna sudah login TAPI mencoba mengakses halaman login ---
  if (to.name === 'Login' && userIsAuthenticated) {
    // Langsung redirect ke dashboard, jangan biarkan mereka melihat form login lagi.
    return next({ name: 'Dashboard' });
  }

  // --- KONDISI 3: Pengguna sudah login TAPI perannya tidak sesuai ---
  if (userIsAuthenticated && to.meta.roles && !to.meta.roles.includes(authStore.user.role)) {
    // Redirect ke halaman 'Unauthorized' atau kembali ke Dashboard.
    // Menggunakan path: '/' lebih aman daripada 'from.path'.
    // Anda bisa membuat halaman Unauthorized.vue untuk pengalaman yang lebih baik.
    console.warn(`Akses ditolak: Peran '${authStore.user.role}' tidak diizinkan mengakses '${to.path}'.`);
    return next({ path: '/' }); 
  }

  // --- JIKA SEMUA KONDISI AMAN ---
  // Lanjutkan navigasi seperti biasa.
  return next();
});

export default router;