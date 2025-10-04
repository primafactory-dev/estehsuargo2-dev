const express = require('express');
const router = express.Router();
const { getProductLogs } = require('../controllers/productLog.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/', protect, authorize('admin'), getProductLogs);

module.exports = router;