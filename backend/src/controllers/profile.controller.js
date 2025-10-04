const { users: User } = require('../models');
const fs = require('fs');
const path = require('path');

/**
 * @desc    Mendapatkan profil pengguna yang sedang login
 * @route   GET /api/profile/me
 * @access  Private
 */
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: "Pengguna tidak ditemukan." });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('GET PROFILE ERROR:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Mengupdate detail profil pengguna yang sedang login (nama, email)
 * @route   PUT /api/profile/me
 * @access  Private
 */
exports.updateMe = async (req, res) => {
  const { name, email } = req.body;
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan' });

    if (!name || !email) {
      return res.status(400).json({ message: 'Nama dan email tidak boleh kosong.' });
    }

    if (email.toLowerCase() !== user.email) {
      const emailExists = await User.findOne({ where: { email: email.toLowerCase() } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email sudah digunakan oleh akun lain.' });
      }
    }

    user.name = name;
    user.email = email.toLowerCase();
    const updatedUser = await user.save();
    
    // Kirim kembali data user yang sudah diupdate
    res.status(200).json({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      profilePictureUrl: updatedUser.profilePictureUrl
    });
  } catch (error) {
    console.error('UPDATE PROFILE ERROR:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Mengubah password pengguna yang sedang login
 * @route   PUT /api/profile/change-password
 * @access  Private
 */
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Semua field wajib diisi.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Password baru minimal harus 6 karakter.' });
  }

  try {
    const user = await User.findByPk(req.user.id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Password saat ini salah.' });
    }

    user.password = newPassword;
    await user.save();
    res.status(200).json({ message: 'Password berhasil diubah.' });

  } catch (error) {
    console.error('CHANGE PASSWORD ERROR:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Mengunggah atau mengubah foto profil
 * @route   PUT /api/profile/picture
 * @access  Private
 */
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Tidak ada file diunggah.' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      // Jika user tidak ditemukan, hapus file yang sudah terlanjur diunggah
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }

    // Hapus foto profil lama jika ada
    if (user.profilePictureUrl) {
      try {
        // Ekstrak nama file dari URL lengkap
        const oldImageFilename = path.basename(new URL(user.profilePictureUrl).pathname);
        // Buat path lengkap ke file lama di server
        const oldImagePath = path.join(__dirname, '..', 'public', 'uploads', 'profiles', oldImageFilename);

        // Hapus file dari sistem file server
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      } catch (err) {
        console.error("Gagal menghapus foto profil lama:", err);
        // Tetap lanjutkan proses meskipun gagal menghapus file lama
      }
    }

    // Ambil nama file baru dari Multer
    const fileName = req.file.filename;

    // Buat URL LENGKAP untuk foto profil baru (KONSISTEN dengan modul Produk)
    const newProfilePictureUrl = `${req.protocol}://${req.get('host')}/uploads/profiles/${fileName}`;

    // Simpan URL lengkap ke database
    user.profilePictureUrl = newProfilePictureUrl;
    await user.save();
    
    // Kirim kembali URL lengkap ke frontend
    res.status(200).json({
      message: 'Foto profil berhasil diperbarui.',
      profilePictureUrl: newProfilePictureUrl // Kirim URL lengkap
    });

  } catch (error) {
    // Jika ada error di tengah proses, hapus file yang baru diunggah agar tidak jadi sampah
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    console.error('UPLOAD PICTURE ERROR:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};