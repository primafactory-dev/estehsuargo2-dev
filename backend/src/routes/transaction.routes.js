const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getAllTransactions,
  getTransactionById
} = require('../controllers/transaction.controller');

const { protect, authorize } = require('../middleware/auth.middleware');

router.route('/')
  .post(protect, authorize('admin', 'kasir'), createTransaction)
  .get(protect, authorize('admin', 'manager'), getAllTransactions);

router.route('/:id')
  .get(protect, authorize('admin', 'manager', 'kasir'), getTransactionById);
module.exports = router;