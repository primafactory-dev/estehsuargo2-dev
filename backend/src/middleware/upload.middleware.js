const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Membuat middleware uploader Multer dengan konfigurasi dinamis.
 * @param {string} destinationFolder - Sub-folder di dalam 'public/uploads/' tempat file akan disimpan.
 * @returns {multer.Instance} - Instance Multer yang telah dikonfigurasi.
 */
const createUploader = (destinationFolder) => {
  // Pastikan direktori tujuan ada, jika tidak, buatkan.
  const fullPath = path.join(__dirname, `../../public/uploads/${destinationFolder}`);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }

  // Konfigurasi penyimpanan untuk Multer
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, fullPath);
    },
    filename: (req, file, cb) => {
      // Buat nama file yang unik: fieldname-timestamp.extension
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
  });

  // Filter file untuk memastikan hanya gambar yang diunggah
  const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const mimeType = allowedTypes.test(file.mimetype);
    const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (mimeType && extName) {
      return cb(null, true);
    }
    cb(new Error('Error: Hanya file gambar (jpeg, jpg, png, gif) yang diizinkan!'));
  };

  return multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // Batas ukuran file 5MB
  });
};

module.exports = createUploader;