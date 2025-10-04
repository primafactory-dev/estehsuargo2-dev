const { users: User, locations: Location } = require('../models'); // <-- PASTIKAN Location diimpor

// @desc    Membuat pengguna baru (oleh Admin)
// @route   POST /api/users
// @access  Private (Admin)
exports.createUser = async (req, res) => {
  // 1. Ambil 'locationId' dari body request
  const { name, email, password, role, locationId } = req.body;
  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    // 2. Sertakan 'locationId' saat membuat user baru.
    //    Jika role adalah 'admin', locationId akan diabaikan (atau bisa di-set null secara eksplisit).
    const user = await User.create({ 
      name, 
      email, 
      password, 
      role, 
      locationId: role === 'admin' ? null : locationId
    });

    // Jangan kirim password dalam response
    const userResponse = { id: user.id, name: user.name, email: user.email, role: user.role, locationId: user.locationId };

    res.status(201).json(userResponse);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan semua pengguna
// @route   GET /api/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    // 3. Tambahkan 'include' untuk mengambil data lokasi terkait
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [{
        model: Location,
        attributes: ['id', 'name'] // Ambil ID dan Nama dari lokasi
      }],
      order: [['createdAt', 'DESC']] // Urutkan user terbaru dulu
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mendapatkan detail satu pengguna
// @route   GET /api/users/:id
// @access  Private (Admin)
exports.getUserById = async (req, res) => {
  try {
    // 4. Tambahkan 'include' juga di sini untuk konsistensi
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Location, attributes: ['id', 'name'] }]
    });
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mengupdate pengguna (oleh Admin)
// @route   PUT /api/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res) => {
  // 5. Ambil 'locationId' dari body request
  const { name, email, role, locationId } = req.body;
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    
    // 6. Update 'locationId'. Jika peran diubah menjadi admin, set 'locationId' ke null.
    //    Jika tidak, gunakan 'locationId' dari request atau biarkan yang lama.
    user.locationId = user.role === 'admin' ? null : (locationId || user.locationId);

    const updatedUser = await user.save();
    
    // Kirim response tanpa password, tapi dengan locationId
    const userResponse = { 
      id: updatedUser.id, 
      name: updatedUser.name, 
      email: updatedUser.email, 
      role: updatedUser.role,
      locationId: updatedUser.locationId
    };
    res.status(200).json(userResponse);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Menghapus pengguna (oleh Admin) (tidak ada perubahan)
// @route   DELETE /api/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    
    if (user.id === req.user.id) {
        return res.status(400).json({ message: "Tidak dapat menghapus akun Anda sendiri" });
    }

    await user.destroy();
    res.status(200).json({ message: 'Pengguna berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
}
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      // --- TAMBAHKAN BLOK 'INCLUDE' INI ---
      include: [{
        model: require('../models').locations, // Impor model Location
        attributes: ['id', 'name'] // Ambil hanya ID dan nama lokasi
      }],
      order: [['name', 'ASC']] // Urutkan berdasarkan nama secara default
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};