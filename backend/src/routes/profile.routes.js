const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { protect } = require('../middleware/auth.middleware');
const createUploader = require('../middleware/upload.middleware');

// Inisialisasi uploader khusus untuk foto profil
// 'picture' adalah nama field yang akan diterima dari frontend
const profileUploader = createUploader('profiles');

// Terapkan middleware 'protect' ke SEMUA rute di bawah ini.
// Ini memastikan hanya pengguna yang sudah login yang bisa mengaksesnya.
router.use(protect);

// Rute untuk mendapatkan dan memperbarui informasi dasar (nama, email)
router.route('/me')
  .get(profileController.getMe)
  .put(profileController.updateMe);

// Rute khusus untuk mengubah password
router.put('/change-password', profileController.changePassword);

// Rute khusus untuk mengunggah/mengubah foto profil
router.put('/picture', profileUploader.single('picture'), profileController.uploadProfilePicture);

module.exports = router;