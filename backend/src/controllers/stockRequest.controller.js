const { 
  sequelize,
  stockRequests: StockRequest, 
  inventories: Inventory,
  products: Product, 
  locations: Location, 
  users: User,
  Sequelize: { Op }
} = require('../models');

// @desc    Membuat permintaan stok baru (oleh Manager)
// @route   POST /api/stock-requests
// @access  Private (Manager)
exports.createRequest = async (req, res) => {
  const { productId, quantity, notes } = req.body;
  const { id: requesterId, locationId } = req.user; // Ambil ID pembuat dan lokasinya

  try {
    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'ProductId dan quantity (lebih dari 0) diperlukan.' });
    }

    // Cek apakah produk ini sudah ada entri inventarisnya di lokasi ini.
    // Jika belum, Admin harus membuatnya terlebih dahulu.
    const inventoryExists = await Inventory.findOne({ where: { productId, locationId } });
    if (!inventoryExists) {
        return res.status(400).json({ message: 'Produk ini belum terdaftar di inventaris lokasi Anda. Hubungi Admin.' });
    }

    const newRequest = await StockRequest.create({
      productId,
      quantity,
      notes,
      requesterId,
      locationId
    });

    res.status(201).json(newRequest);

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan semua permintaan stok (Admin melihat semua, Manager melihat lokasinya)
// @route   GET /api/stock-requests
// @access  Private (Admin, Manager)
exports.getAllRequests = async (req, res) => {
  const { role, locationId } = req.user;

  try {
    let whereClause = {};

    // Jika yang login adalah manager, filter berdasarkan lokasinya
    if (role === 'manager') {
      whereClause.locationId = locationId;
    }

    const requests = await StockRequest.findAll({
      where: whereClause,
      include: [
        { model: Product, attributes: ['name'] },
        { model: Location, attributes: ['name'] },
        { model: User, as: 'Requester', attributes: ['name'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(requests);

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Menangani permintaan stok (Approve/Reject) oleh Admin
// @route   PUT /api/stock-requests/:id/handle
// @access  Private (Admin)
exports.handleRequest = async (req, res) => {
  // 1. Baca 'status' dari req.body, bukan 'action'
  const { status } = req.body;
  const { id: requestId } = req.params;
  const { id: adminId } = req.user; // Ambil ID admin yang memproses

  // 2. Validasi nilai 'status' yang benar
  if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: "Aksi tidak valid. Harus 'APPROVED' atau 'REJECTED'." });
  }

  const t = await sequelize.transaction();

  try {
    const stockRequest = await StockRequest.findByPk(requestId, { transaction: t });

    if (!stockRequest) {
      await t.rollback();
      return res.status(404).json({ message: 'Permintaan stok tidak ditemukan.' });
    }

    if (stockRequest.status !== 'PENDING') {
      await t.rollback();
      return res.status(400).json({ message: 'Permintaan ini sudah diproses sebelumnya.' });
    }

    // Update status permintaan dan catat siapa yang memproses
    stockRequest.status = status;
    stockRequest.approverId = adminId;
    
    // --- Logika Inti: Update Inventaris HANYA JIKA DISETUJUI ---
    if (status === 'APPROVED') {
      const inventoryItem = await Inventory.findOne({
        where: {
          productId: stockRequest.productId,
          locationId: stockRequest.locationId
        },
        transaction: t
      });

      if (inventoryItem) {
        // Jika entri inventaris sudah ada, tambahkan jumlahnya
        inventoryItem.quantity += stockRequest.quantity;
        await inventoryItem.save({ transaction: t });
      } else {
        // Jika belum ada, buat entri inventaris baru
        await Inventory.create({
          productId: stockRequest.productId,
          locationId: stockRequest.locationId,
          quantity: stockRequest.quantity
        }, { transaction: t });
      }
    }
    
    // Simpan perubahan pada permintaan stok itu sendiri
    await stockRequest.save({ transaction: t });

    // Jika semua berhasil, commit
    await t.commit();

    res.status(200).json({ message: `Permintaan berhasil di-${status.toLowerCase()}.` });

  } catch (error) {
    await t.rollback();
    console.error("Error saat handleRequest:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};