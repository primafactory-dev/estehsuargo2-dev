const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboard.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Endpoint ini hanya bisa diakses oleh admin dan manager yang sudah login
router.get('/', protect, authorize('admin', 'manager','kasir'), getDashboardStats);

module.exports = router;