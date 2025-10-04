const { promotions: Promotion, products: Product } = require('../models');

// @desc    Mendapatkan semua promo
// @route   GET /api/promotions
// @access  Private (Admin)
exports.getAllPromotions = async (req, res) => {
    console.log("--- Memulai getAllPromotions ---"); 
  try {
    console.log("Mencoba menjalankan Promotion.findAll...");
    const promotions = await Promotion.findAll({
      // Sertakan data produk yang terkait dengan promo
      include: [{
        model: Product,
        attributes: ['id', 'name'] // Ambil hanya ID dan nama produk
      }],
      order: [['createdAt', 'DESC']] // Tampilkan yang terbaru dulu
    });
    console.log(`Berhasil menemukan ${promotions.length} promo.`); 
    res.status(200).json(promotions);
  } catch (error) {
    console.error("ERROR saat getAllPromotions:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Membuat promo baru
// @route   POST /api/promotions
// @access  Private (Admin)
exports.createPromotion = async (req, res) => {
  const { name, productId, type, buyQuantity, getQuantity, isActive } = req.body;
  try {
    const promo = await Promotion.create({
      name,
      productId,
      type,
      buyQuantity,
      getQuantity,
      isActive
    });
    res.status(201).json(promo);
  } catch (error) {
    console.error("ERROR saat createPromotion:", error);
    res.status(400).json({ message: 'Gagal membuat promo', error: error.message });
  }
};

// @desc    Mendapatkan semua promo
// @route   GET /api/promotions
// @access  Private (Admin)
exports.getAllPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.findAll({
      include: [{
        model: Product,
        attributes: ['id', 'name']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(promotions);
  } catch (error) {
    console.error("ERROR saat getAllPromotions:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mengupdate promo
// @route   PUT /api/promotions/:id
// @access  Private (Admin)
exports.updatePromotion = async (req, res) => {
  try {
    const promo = await Promotion.findByPk(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promo tidak ditemukan' });
    }
    await promo.update(req.body);
    res.status(200).json(promo);
  } catch (error) {
    console.error("ERROR saat updatePromotion:", error);
    res.status(400).json({ message: 'Gagal mengupdate promo', error: error.message });
  }
};

// @desc    Menghapus promo
// @route   DELETE /api/promotions/:id
// @access  Private (Admin)
exports.deletePromotion = async (req, res) => {
  try {
    const promo = await Promotion.findByPk(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promo tidak ditemukan' });
    }
    await promo.destroy();
    res.status(200).json({ message: 'Promo berhasil dihapus' });
  } catch (error) {
    console.error("ERROR saat deletePromotion:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};