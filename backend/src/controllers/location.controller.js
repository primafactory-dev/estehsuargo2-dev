const { locations: Location } = require('../models');

// @desc    Membuat lokasi baru
// @route   POST /api/locations
// @access  Private (Admin)
exports.createLocation = async (req, res) => {
  const { name, address } = req.body;
  try {
    const location = await Location.create({ name, address });
    res.status(201).json(location);
  } catch (error) {
    res.status(400).json({ message: 'Gagal membuat lokasi', error: error.message });
  }
};

// @desc    Mendapatkan semua lokasi
// @route   GET /api/locations
// @access  Private (Admin)
exports.getAllLocations = async (req, res) => {
  try {
    const locations = await Location.findAll({ order: [['name', 'ASC']] });
    res.status(200).json(locations);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mengupdate lokasi
// @route   PUT /api/locations/:id
// @access  Private (Admin)
exports.updateLocation = async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({ message: 'Lokasi tidak ditemukan' });
    }
    await location.update(req.body);
    res.status(200).json(location);
  } catch (error) {
    res.status(400).json({ message: 'Gagal mengupdate lokasi', error: error.message });
  }
};

// @desc    Menghapus lokasi
// @route   DELETE /api/locations/:id
// @access  Private (Admin)
exports.deleteLocation = async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({ message: 'Lokasi tidak ditemukan' });
    }
    await location.destroy();
    res.status(200).json({ message: 'Lokasi berhasil dihapus' });
  } catch (error) {
    // Tangani error jika lokasi masih digunakan oleh user
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: 'Lokasi tidak dapat dihapus karena masih digunakan oleh pengguna.' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};