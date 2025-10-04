const express = require('express');
const router = express.Router();
const {
  createRequest,
  getAllRequests,
  handleRequest
} = require('../controllers/stockRequest.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Endpoint untuk Manager membuat permintaan baru
router.post(
  '/', 
  protect, 
  authorize('manager'), 
  createRequest
);

// Endpoint untuk Admin/Manager melihat daftar permintaan
router.get(
  '/',
  protect,
  authorize('admin', 'manager'),
  getAllRequests
);

// Endpoint untuk Admin menangani (approve/reject) permintaan
router.put(
  '/:id/handle',
  protect,
  authorize('admin'),
  handleRequest
);

module.exports = router;