const app = require('./app');
const db = require('./src/config/database');

const PORT = process.env.PORT || 5000;

// Fungsi untuk memulai server
const startServer = async () => {
  try {
    await db.authenticate();
    console.log('Koneksi database berhasil.');

    // Sinkronisasi model Sequelize dengan database
    await require('./src/models').sequelize.sync(); // Gunakan ini {alter:true}
    console.log('Semua model berhasil disinkronkan.');

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Tidak dapat terhubung ke database:', error);
  }
};

startServer();