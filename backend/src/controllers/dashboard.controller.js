const { sequelize, transactions: Transaction, transactionDetails: TransactionDetail, products: Product, users: User, Sequelize: { Op } } = require('../models');
exports.getDashboardStats = async (req, res) => {
  try {
    // Ambil info lengkap user yang sedang login
    const { id: userId, role, locationId } = req.user;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    
    // Siapkan klausa WHERE dasar untuk query
    let whereClauseToday = {
      createdAt: { [Op.between]: [todayStart, todayEnd] }
    };
    let transactionWhereClause = {}; // Filter tambahan berdasarkan peran

    // --- LOGIKA FILTER BERDASARKAN PERAN ---
    
    if (role === 'kasir') {
      // Kasir hanya melihat transaksi miliknya
      whereClauseToday.userId = userId;

      const revenueTodayByCashier = await Transaction.sum('totalAmount', { where: whereClauseToday });
      const transactionsTodayByCashier = await Transaction.count({ where: whereClauseToday });

      return res.status(200).json({
        kpis: {
          revenueToday: revenueTodayByCashier || 0,
          transactionsToday: transactionsTodayByCashier || 0,
        },
        salesChartData: [], topProducts: [], recentTransactions: []
      });

    } else if (role === 'manager') {
      if (!locationId) {
        return res.status(403).json({ message: 'Manager tidak terhubung ke lokasi manapun.' });
      }
      // 1. Dapatkan semua ID pengguna di lokasi yang sama
      const usersInLocation = await User.findAll({ 
          where: { locationId: locationId }, 
          attributes: ['id'] 
      });
      const userIdsInLocation = usersInLocation.map(u => u.id);

      // 2. Filter transaksi HANYA dari user-user di lokasi tersebut
      transactionWhereClause.userId = { [Op.in]: userIdsInLocation };
    }
    // Jika peran adalah 'admin', transactionWhereClause akan tetap kosong {}, artinya tidak ada filter tambahan.

    // --- PENGAMBILAN DATA ---

    // Gabungkan klausa 'where'
    const finalWhereToday = { ...whereClauseToday, ...transactionWhereClause };
    
    // KPI (Pendapatan & Transaksi Hari Ini)
    const totalRevenueToday = await Transaction.sum('totalAmount', { where: finalWhereToday });
    const transactionsTodayCount = await Transaction.count({ where: finalWhereToday });

    // Grafik Penjualan 7 Hari
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    const finalWhere7Days = { createdAt: { [Op.gte]: sevenDaysAgo }, ...transactionWhereClause };

    const salesLast7Days = await Transaction.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'total']
      ],
      where: finalWhere7Days,
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
    });

    // Produk Terlaris
    const topSellingProducts = await Product.findAll({
        attributes: [
            'id',
            'name',
            [sequelize.fn('SUM', sequelize.col('TransactionDetails.quantity')), 'totalQuantity']
        ],
        include: [{
            model: TransactionDetail,
            attributes: [], // Tidak perlu mengambil kolom dari sini
            required: true // INNER JOIN, hanya produk yang pernah terjual
        }],
        group: ['Product.id', 'Product.name'],
        order: [[sequelize.fn('SUM', sequelize.col('TransactionDetails.quantity')), 'DESC']],
        limit: 5,
        subQuery: false // Penting untuk query agregasi dengan limit
    });
    
    // Transaksi Terbaru
    const recentTransactions = await Transaction.findAll({
        where: transactionWhereClause,
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, attributes: ['name'] }]
    });

    res.status(200).json({
      kpis: {
        revenueToday: totalRevenueToday || 0,
        transactionsToday: transactionsTodayCount || 0,
      },
      salesChartData: salesLast7Days,
      topProducts: topSellingProducts,
      recentTransactions: recentTransactions,
    });

  } catch (error) {
    console.error("ERROR di getDashboardStats:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};