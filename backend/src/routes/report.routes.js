const express = require('express');
const router = express.Router();
const { getSalesSummary } = require('../controllers/report.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Lindungi rute ini untuk Admin dan Manager
router.get('/sales-summary', protect, authorize('admin', 'manager'), getSalesSummary);

module.exports = router;