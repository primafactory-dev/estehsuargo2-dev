const { productLogs: ProductLog, users: User } = require('../models');

// @desc    Mengambil semua riwayat perubahan produk
// @route   GET /api/product-logs
// @access  Private (Admin)
exports.getProductLogs = async (req, res) => {
  try {
    const logs = await ProductLog.findAll({
      order: [['createdAt', 'DESC']],
      include: [{
        model: User,
        attributes: ['id', 'name'] // Sertakan nama operator yang melakukan aksi
      }]
    });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};