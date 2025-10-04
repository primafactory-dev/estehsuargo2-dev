const { inventories: Inventory, products: Product, locations: Location, sequelize } = require('../models');

// @desc    Menambah entri inventaris baru untuk produk di lokasi baru
// @route   POST /api/inventories
// @access  Private (Admin)
exports.addStockToNewLocation = async (req, res) => {
  const { productId, locationId, quantity } = req.body;

  try {
    if (!productId || !locationId || quantity === undefined) {
      return res.status(400).json({ message: 'ProductId, locationId, dan quantity diperlukan.' });
    }

    // Cek apakah entri sudah ada
    const existingEntry = await Inventory.findOne({ where: { productId, locationId } });
    if (existingEntry) {
      return res.status(400).json({ message: 'Produk ini sudah memiliki entri stok di lokasi ini. Gunakan fitur penyesuaian stok.' });
    }

    const newInventory = await Inventory.create({
      productId,
      locationId,
      quantity
    });

    res.status(201).json(newInventory);

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Menyesuaikan stok yang ada (menambah atau mengurangi)
// @route   POST /api/inventories/adjust
// @access  Private (Admin)
exports.adjustStock = async (req, res) => {
  const { productId, locationId, quantity } = req.body; // quantity bisa positif atau negatif

  try {
    if (!productId || !locationId || quantity === undefined) {
      return res.status(400).json({ message: 'ProductId, locationId, dan quantity diperlukan.' });
    }

    const inventoryItem = await Inventory.findOne({ where: { productId, locationId } });

    if (!inventoryItem) {
      return res.status(404).json({ message: 'Entri inventaris tidak ditemukan.' });
    }

    // Gunakan sequelize.literal untuk penyesuaian yang aman
    inventoryItem.quantity = sequelize.literal(`quantity + ${parseInt(quantity)}`);
    await inventoryItem.save();

    res.status(200).json(inventoryItem);

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan semua entri inventaris untuk satu produk
// @route   GET /api/inventories/product/:productId
// @access  Private (Admin, Manager)
exports.getInventoryByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const inventories = await Inventory.findAll({
      where: { productId },
      include: [{
        model: Location,
        attributes: ['name']
      }],
      order: [[Location, 'name', 'ASC']]
    });

    res.status(200).json(inventories);

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};