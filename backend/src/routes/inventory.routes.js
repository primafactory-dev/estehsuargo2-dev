const express = require('express');
const router = express.Router();
const { 
    getInventoryByProduct, 
    adjustStock,
    addStockToNewLocation 
} = require('../controllers/inventory.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// router.use(protect, authorize('admin')); // <-- HAPUS ATAU KOMENTARI BARIS INI

// Endpoint untuk mendapatkan detail inventaris suatu produk
router.get(
    '/product/:productId', 
    protect, 
    authorize('admin', 'manager'), 
    getInventoryByProduct
);

// Endpoint untuk menyesuaikan stok yang ada
router.post(
    '/adjust', 
    protect, 
    authorize('admin'), 
    adjustStock
);

// Endpoint untuk menambah entri inventaris baru
router.post(
    '/',
    protect, 
    authorize('admin'), 
    addStockToNewLocation
);

module.exports = router;