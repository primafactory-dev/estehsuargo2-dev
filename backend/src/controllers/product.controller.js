const { sequelize, products: Product,  promotions: Promotion, productLogs: ProductLog, inventories: Inventory,  stockRequests: StockRequest ,Sequelize: { Op } } = require('../models');

exports.createProduct = async (req, res) => {
  const { name, description, price } = req.body;
  let imageUrl = null;

  if (req.file) {
    // Dapatkan hanya nama filenya (contoh: image-175930946192-63954714.png)
    const fileName = req.file.filename;

    // Bangun URL lengkap yang bisa diakses dari frontend
    // Ini akan menghasilkan: http://localhost:5000/uploads/products/namafile.png
    imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${fileName}`;
  }

  try {
    const product = await Product.create({
      name,
      description,
      price,
      imageUrl // Sekarang imageUrl berisi URL yang valid
    });
    
    // Buat log aktivitas
    await ProductLog.create({
      productId: product.id,
      productName: product.name,
      action: 'CREATED',
      userId: req.user.id,
      details: product.toJSON()
    });

    return res.status(201).json(product);

  } catch (error) {
    console.error("ERROR saat create produk:", error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan semua produk (disesuaikan dengan peran)
// @route   GET /api/products
// @access  Private
exports.getAllProducts = async (req, res) => {
  const { role, locationId } = req.user;

  try {
    let products;

    if (role === 'admin') {
      // --- QUERY UNTUK ADMIN ---
      // Query ini menggunakan GROUP BY, jadi harus dikonfigurasi dengan benar
      products = await Product.findAll({
        attributes: [
          'id', 'name', 'description', 'price', 'imageUrl', 'createdAt', 'updatedAt',
          [sequelize.fn('IFNULL', sequelize.fn('SUM', sequelize.col('Inventories.quantity')), 0), 'totalStock']
        ],
        include: [{
          model: Inventory,
          attributes: []
        }],
        group: ['Product.id'], // Cukup group by Primary Key dari tabel utama
        order: [['name', 'ASC']],
        subQuery: false
      });

    } else if (role === 'manager' || role === 'kasir') {
      // --- QUERY UNTUK MANAGER & KASIR ---
      // Query ini adalah JOIN sederhana, TIDAK MEMBUTUHKAN GROUP BY
      if (!locationId) {
        return res.status(200).json([]);
      }
      products = await Product.findAll({
        attributes: [
          'id', 'name', 'description', 'price', 'imageUrl', 'createdAt', 'updatedAt',
          [sequelize.col('Inventories.quantity'), 'totalStock']
        ],
        include: [
          {
            model: Inventory,
            as: 'Inventories',
            attributes: [], // Tidak perlu mengambil atribut dari sini, sudah di SELECT utama
            where: { locationId: locationId },
            required: true // INNER JOIN
          },
          {
            model: StockRequest,
            as: 'StockRequests',
            where: { locationId: locationId },
            order: [['createdAt', 'DESC']],
            limit: 1,
            required: false, // LEFT JOIN
            attributes: ['status', 'createdAt']
          },
          {
            model: Promotion,
            where: { isActive: true }, // Hanya ambil promo yang aktif
            required: false // LEFT JOIN, agar produk tetap tampil meski tidak punya promo
          }
        ],
        order: [['name', 'ASC']],
      });
    } else {
      // Untuk peran lain, kirim data produk tanpa stok
      products = await Product.findAll({
          order: [['name', 'ASC']],
          attributes: [
              'id', 'name', 'description', 'price', 'imageUrl', 'createdAt', 'updatedAt',
              [sequelize.literal('0'), 'totalStock']
          ]
      });
    }
    
    // Kirim respons
    return res.status(200).json(products);

  } catch (error) {
    console.error("ERROR saat getAllProducts:", error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


// @desc    Mendapatkan satu produk berdasarkan ID
// @route   GET /api/products/:id
// @access  Private
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


// @desc    Mengupdate produk
// @route   PUT /api/products/:id
// @access  Private (Admin)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    const beforeUpdate = product.get({ plain: true });

    // Secara default, gunakan imageUrl yang sudah ada
    let imageUrl = product.imageUrl;

    // Jika ada file baru yang diunggah
    if (req.file) {
      // Langkah 1: Hapus gambar lama jika ada
      if (product.imageUrl) {
        try {
          // Ambil nama file dari URL (contoh: http://.../gambar.png -> gambar.png)
          const oldImageFilename = path.basename(new URL(product.imageUrl).pathname);
          // Buat path lengkap ke file lama
          const oldImagePath = path.join(__dirname, '..', 'public', 'uploads', 'products', oldImageFilename);

          // Hapus file lama dari server
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        } catch (err) {
            console.error("Gagal menghapus gambar lama:", err);
            // Lanjutkan proses update meskipun gambar lama gagal dihapus
        }
      }

      // Langkah 2: Buat URL yang benar untuk gambar baru
      const fileName = req.file.filename;
      imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${fileName}`;
    }
    
    // Siapkan data untuk diupdate
    const updatedData = { ...req.body, imageUrl };
    await product.update(updatedData);

    const afterUpdate = product.get({ plain: true });

    // Buat log aktivitas
    await ProductLog.create({
      productId: product.id,
      productName: afterUpdate.name,
      action: 'UPDATED',
      userId: req.user.id,
      details: { before: beforeUpdate, after: afterUpdate }
    });

    return res.status(200).json(product);

  } catch (error) {
    console.error("ERROR saat update produk:", error); 
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Menghapus produk
// @route   DELETE /api/products/:id
// @access  Private (Admin)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
    
    const deletedProductData = product.toJSON();
    
    await ProductLog.create({
      productId: product.id,
      productName: product.name,
      action: 'DELETED',
      userId: req.user.id,
      details: deletedProductData
    });

    await product.destroy();
    
    return res.status(200).json({ message: 'Produk berhasil dihapus' });

  } catch (error) {
    console.error("ERROR saat delete produk:", error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: 'Produk tidak dapat dihapus karena masih terkait dengan data lain (transaksi/inventaris).' });
    }
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan produk berdasarkan ID
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Produk tidak ditemukan.' });
        }
        res.status(200).json(product);
    } catch (error) {
        console.error("GET PRODUCT BY ID ERROR:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};