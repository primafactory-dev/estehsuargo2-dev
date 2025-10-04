const { 
  sequelize, 
  products: Product, 
  transactions: Transaction, 
  transactionDetails: TransactionDetail, 
  users: User, 
  inventories: Inventory,
  promotions: Promotion,
  Sequelize: { Op } 
} = require('../models');


// ==========================================================
// FUNGSI PEMBANTU (HELPER FUNCTION)
// ==========================================================
/**
 * Memproses satu item dari keranjang belanja.
 * Mengkalkulasi diskon, promo, mengurangi stok, dan menyiapkan data untuk disimpan.
 * @param {object} cartItem - Item dari keranjang, cth: { productId: 1, quantity: 2 }
 * @param {number} locationId - ID lokasi tempat transaksi terjadi
 * @param {boolean} applyDiscounts - Flag apakah diskon produk diaktifkan
 * @param {object} transaction - Objek transaksi Sequelize
 * @returns {Promise<object>} - Objek yang berisi subtotal dan data untuk TransactionDetail
 */
async function processCartItem(cartItem, locationId, applyDiscounts, transaction) {
  const { productId, quantity } = cartItem;

  // 1. Ambil data produk, inventaris, dan promo secara bersamaan
  const [product, inventoryItem] = await Promise.all([
    Product.findByPk(productId, { transaction }),
    Inventory.findOne({ where: { productId, locationId }, transaction, lock: transaction.LOCK.UPDATE })
  ]);

  if (!product || !inventoryItem || inventoryItem.quantity < quantity) {
    throw new Error(`Stok untuk produk '${product?.name || 'N/A'}' tidak mencukupi.`);
  }

  // 2. Inisialisasi variabel kalkulasi
  let pricePerItem = parseFloat(product.price);
  let finalQuantityToPay = quantity;
  let notes = [];
  let appliedDiscount = 0;

  // 3. Terapkan Diskon Produk (jika diaktifkan)
  if (applyDiscounts && product.discountPercent > 0) {
    pricePerItem = pricePerItem * (1 - (parseFloat(product.discountPercent) / 100));
    notes.push(`Diskon ${product.discountPercent}%`);
    appliedDiscount = product.discountPercent;
  }

  // 4. Terapkan Promo "Beli X Gratis Y"
  const promo = await Promotion.findOne({ 
    where: { productId, isActive: true, type: 'BUY_X_GET_Y_FREE' }, 
    transaction 
  });
  if (promo && quantity >= promo.buyQuantity) {
    const timesApplied = Math.floor(quantity / promo.buyQuantity);
    const freeItems = timesApplied * promo.getQuantity;
    finalQuantityToPay = Math.max(0, quantity - freeItems); // Pastikan tidak negatif
    notes.push(`Promo Beli ${promo.buyQuantity} Gratis ${promo.getQuantity}`);
  }

  // 5. Kurangi stok dari inventaris
  inventoryItem.quantity -= quantity; // Stok selalu dikurangi berdasarkan jumlah yang diambil customer
  await inventoryItem.save({ transaction });

  // 6. Siapkan hasil
  const subtotal = finalQuantityToPay * pricePerItem;
  const detailData = {
    productId,
    quantity, // Kuantitas asli
    priceAtTransaction: pricePerItem, // Harga setelah diskon
    subtotal,
    originalPrice: parseFloat(product.price),
    appliedDiscountPercent: appliedDiscount,
    notes: notes.join(', ') || null, // Gabungkan catatan atau set null jika kosong
  };

  return { subtotal, detailData };
}


// ==========================================================
// FUNGSI UTAMA 'createTransaction'
// ==========================================================
exports.createTransaction = async (req, res) => {
  const { cartItems, paymentMethod, applyDiscounts } = req.body;
  const { id: userId, locationId } = req.user;

  // Validasi input
  if (!locationId) {
    return res.status(403).json({ message: 'Pengguna tidak terhubung ke lokasi manapun.' });
  }
  if (!paymentMethod || !['cash', 'qris'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'Metode pembayaran tidak valid.' });
  }
  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
    return res.status(400).json({ message: 'Keranjang belanja kosong.' });
  }

  const t = await sequelize.transaction();

  try {
    // Jalankan semua pemrosesan item secara paralel
    const processedItems = await Promise.all(
      cartItems.map(item => processCartItem(item, locationId, applyDiscounts, t))
    );
    
    // Hitung total akhir dari semua subtotal yang sudah dikalkulasi
    const totalAmount = processedItems.reduce((sum, item) => sum + item.subtotal, 0);

    // Buat record transaksi utama
    const transaction = await Transaction.create({
      userId,
      totalAmount,
      paymentMethod,
      discountsApplied: applyDiscounts || false 
    }, { transaction: t });

    // Siapkan dan buat semua record detail transaksi
    const transactionDetailsData = processedItems.map(item => ({
      ...item.detailData,
      transactionId: transaction.id
    }));
    await TransactionDetail.bulkCreate(transactionDetailsData, { transaction: t });

    // Jika semua berhasil, commit
    await t.commit();
    
    return res.status(201).json({ message: 'Transaksi berhasil dibuat', transaction });

  } catch (error) {
    // Jika ada satu saja error, rollback semuanya
    await t.rollback();
    console.error(`[TRANSACTION FAILED] UserID: ${userId}, LocationID: ${locationId}, Error: ${error.message}`);
    return res.status(400).json({ message: 'Transaksi gagal', error: error.message });
  }
};


// --- getAllTransactions DIPERBARUI ---
exports.getAllTransactions = async (req, res) => {
  try {
    const { role, locationId } = req.user;
    const { startDate, endDate } = req.query;

    let queryOptions = {
      // --- PERBAIKAN UTAMA: TAMBAHKAN INCLUDE INI ---
      include: [
        { 
          model: User, 
          attributes: ['id', 'name', 'email'] 
        },
        {
          model: TransactionDetail,
          include: [{
            model: Product,
            attributes: ['name']
          }]
        }
      ],
      // --- SELESAI PERBAIKAN ---
      order: [['createdAt', 'DESC']],
      where: {}
    };

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      queryOptions.where.createdAt = { [Op.between]: [start, end] };
    }

    if (role === 'manager') {
      if (!locationId) {
        return res.status(200).json([]);
      }
      const usersInLocation = await User.findAll({ 
          where: { locationId: locationId }, 
          attributes: ['id'] 
      });
      const userIdsInLocation = usersInLocation.map(u => u.id);
      queryOptions.where.userId = { [Op.in]: userIdsInLocation };
    }
    
    const transactions = await Transaction.findAll(queryOptions);
    return res.status(200).json(transactions);

  } catch (error) {
    console.error("getAllTransactions error:", error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

exports.getTransactionById = async (req, res) => {
  const { id } = req.params;
  try {
    // --- QUERY 1: Ambil data transaksi utama ---
    const transaction = await Transaction.findByPk(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    
    // --- QUERY 2: Ambil data pengguna (operator) yang terkait ---
    const user = await User.findByPk(transaction.userId, {
      attributes: ['id', 'name', 'email']
    });
    console.log("Berhasil mengambil data User. Sekarang akan mengambil TransactionDetail..."); 
    // --- QUERY 3: Ambil semua detail transaksi beserta data produknya ---
    const details = await TransactionDetail.findAll({
      where: { transactionId: id },
      include: [{
        model: Product,
        attributes: ['id', 'name']
      }]
    });
    
    // --- Gabungkan semua hasil secara manual ---
    const result = {
      ...transaction.get({ plain: true }), // Data transaksi utama
      User: user,                           // Data pengguna
      TransactionDetails: details           // Array detail transaksi
    };

    // Kirim respons
    return res.status(200).json(result);

  } catch (error) {
    console.error(`!!! ERROR FATAL di getTransactionById untuk Transaksi ID: ${id} !!!`, error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};