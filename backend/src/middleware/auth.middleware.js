const jwt = require('jsonwebtoken');
const { users: User } = require('../models');

// Middleware 'protect' untuk verifikasi token
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Ambil user beserta data lokasi untuk digunakan di controller lain
      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] },
        include: [{ model: require('../models').locations, attributes: ['id', 'name'] }]
      });
      
      // Jika user tidak ditemukan di DB (misalnya sudah dihapus)
      if (!req.user) {
        return res.status(401).json({ message: 'Pengguna yang terhubung dengan token ini tidak lagi ada.' });
      }

      return next(); // Panggil next() dan hentikan eksekusi

    } catch (error) {
      return res.status(401).json({ message: 'Tidak terautentikasi, token gagal' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Tidak terautentikasi, tidak ada token' });
  }
};


// Middleware 'authorize' untuk verifikasi peran
exports.authorize = (...roles) => {
  // Ini mengembalikan fungsi middleware yang sebenarnya
  return (req, res, next) => {
    const userRole = req.user?.role;
    console.log(`--- [AUTHORIZE] Mengecek Rute: ${req.originalUrl}. Peran User: '${userRole}'. Peran yang Diizinkan: [${roles.join(', ')}] ---`);

    if (!userRole) {
      console.error("Authorize GAGAL: req.user tidak ada. Middleware 'protect' mungkin gagal atau tidak dijalankan sebelumnya.");
      return res.status(503).json({ message: 'Kesalahan server: data pengguna tidak tersedia.' });
    }

    if (!roles.includes(userRole)) {
      console.warn(`Authorize DITOLAK: Peran '${userRole}' tidak ada di dalam daftar yang diizinkan.`);
      return res.status(403).json({
        message: `Akses ditolak. Peran Anda (${userRole}) tidak diizinkan untuk mengakses rute ini.`
      });
    }

    console.log("Authorize BERHASIL. Melanjutkan ke controller...");
    return next(); // Panggil next() untuk melanjutkan ke middleware/controller berikutnya
  };
};