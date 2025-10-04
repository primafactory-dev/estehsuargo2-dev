const express = require('express');
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/product.controller');

const { protect, authorize } = require('../middleware/auth.middleware');
const createUploader = require('../middleware/upload.middleware');

const productUploader = createUploader('products');
// Terapkan middleware di sini
router.route('/')
  // Gunakan .single('image_field_name') untuk menerima satu file
  // 'image' adalah nama field yang akan dikirim dari frontend
  .post(protect, authorize('admin', 'manager'), productUploader.single('image'), createProduct)
  .get(protect, getAllProducts);

router.route('/:id')
  .get(protect, getProductById)
  .put(protect, authorize('admin', 'manager'), productUploader.single('image'), updateProduct)
  .delete(protect, authorize('admin', 'manager'), deleteProduct);

module.exports = router;