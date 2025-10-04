const express = require('express');
const router = express.Router();
const {
  createPromotion,
  getAllPromotions,
  updatePromotion,
  deletePromotion
} = require('../controllers/promotion.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Lindungi semua rute promo hanya untuk Admin
router.use(protect, authorize('admin'));

// Rute untuk mendapatkan semua promo (GET) dan membuat promo baru (POST)
router.route('/')
  .get(getAllPromotions)
  .post(createPromotion);

// Rute untuk update (PUT) dan delete (DELETE) promo spesifik berdasarkan ID
router.route('/:id')
  .put(updatePromotion)
  .delete(deletePromotion);

module.exports = router;