const { users: User, locations: Location } = require('../models'); // <-- PASTIKAN Location diimpor
const jwt = require('jsonwebtoken');

// Fungsi untuk generate token (tidak ada perubahan)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// @desc    Register a new user (tidak ada perubahan fungsionalitas inti)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  // Catatan: Proses registrasi standar tidak meng-assign lokasi.
  // Ini biasanya dilakukan oleh Admin melalui halaman Manajemen Pengguna.
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    const user = await User.create({ name, email, password, role });
    
    const userResponse = { id: user.id, name: user.name, email: user.email, role: user.role };

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: userResponse
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


// ==========================================================
// PERUBAHAN UTAMA DI SINI
// ==========================================================
// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Mohon masukkan email dan password' });
        }

        // 1. Lakukan 'include' untuk mengambil data relasi 'Location'
        const user = await User.findOne({ 
          where: { email },
          include: [{
            model: Location, // Sertakan model Location
            attributes: ['id', 'name'] // Hanya ambil ID dan Nama lokasi
          }]
        });

        // 2. Lakukan pengecekan password
        if (user && (await user.comparePassword(password))) {
            const token = generateToken(user.id);

            // 3. Susun objek respons yang sekarang menyertakan data lokasi
            //    user.Location akan berisi objek { id: ..., name: ... } jika user punya lokasi,
            //    atau akan bernilai `null` jika tidak (misalnya untuk Admin).
            const userResponse = { 
              id: user.id, 
              name: user.name, 
              email: user.email, 
              role: user.role,
              profilePictureUrl: user.profilePictureUrl,
              Location: user.Location // <-- INI DATA BARUNYA
            };
            
            res.status(200).json({
              message: 'Login berhasil',
              user: userResponse,
              token
            });
        } else {
            res.status(401).json({ message: 'Email atau password salah' });
        }
    } catch (error) {
        console.error("Login error:", error); // Tambahkan log untuk debugging
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};