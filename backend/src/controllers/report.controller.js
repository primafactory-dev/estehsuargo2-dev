const { sequelize, transactions: Transaction, transactionDetails: TransactionDetail, products: Product, users: User, Sequelize: { Op } } = require('../models');

// @desc    Mendapatkan ringkasan laporan penjualan
// @route   GET /api/reports/sales-summary
// @access  Private (Admin, Manager)
exports.getSalesSummary = async (req, res) => {
  try {
    const { role, locationId } = req.user;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Parameter startDate dan endDate diperlukan.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    let whereClause = {
      createdAt: { [Op.between]: [start, end] }
    };
    
    if (role === 'manager') {
      if (!locationId) return res.status(200).json({ totalRevenue: 0, transactionCount: 0, averagePerTransaction: 0, topSellingProduct: null });

      const usersInLocation = await User.findAll({ where: { locationId }, attributes: ['id'] });
      const userIdsInLocation = usersInLocation.map(u => u.id);
      whereClause.userId = { [Op.in]: userIdsInLocation };
    }

    // --- PERBAIKAN UTAMA DI SINI ---
    // Gunakan query yang terpisah dan lebih andal untuk produk terlaris
    const topSellingProductQuery = async () => {
        const result = await Product.findOne({
            attributes: [
                'id',
                'name',
                [sequelize.fn('SUM', sequelize.col('TransactionDetails.quantity')), 'totalQuantity']
            ],
            include: [{
                model: TransactionDetail,
                attributes: [],
                required: true,
                include: [{
                    model: Transaction,
                    attributes: [],
                    where: whereClause, // Terapkan filter di sub-query
                    required: true
                }]
            }],
            group: ['Product.id', 'Product.name'],
            order: [[sequelize.fn('SUM', sequelize.col('TransactionDetails.quantity')), 'DESC']],
            subQuery: false
        });
        return result;
    };

    // Jalankan semua query agregasi secara paralel
    const [totalRevenue, transactionCount, topSellingProduct] = await Promise.all([
      Transaction.sum('totalAmount', { where: whereClause }),
      Transaction.count({ where: whereClause }),
      topSellingProductQuery() // Jalankan query produk terlaris
    ]);

    const averagePerTransaction = transactionCount > 0 ? totalRevenue / transactionCount : 0;
    
    res.status(200).json({
      totalRevenue: totalRevenue || 0,
      transactionCount: transactionCount || 0,
      averagePerTransaction: averagePerTransaction,
      topSellingProduct: topSellingProduct ? {
        name: topSellingProduct.name,
        quantity: parseInt(topSellingProduct.get('totalQuantity'), 10)
      } : null
    });

  } catch (error) {
    console.error("getSalesSummary error:", error); // <-- PERIKSA TERMINAL UNTUK LOG INI
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};