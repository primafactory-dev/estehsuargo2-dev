const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');

const app = express();
const productLogRoutes = require('./src/routes/productLog.routes');
const locationRoutes = require('./src/routes/location.routes');
const inventoryRoutes = require('./src/routes/inventory.routes'); 
const stockRequestRoutes = require('./src/routes/stockRequest.routes');
const promotionRoutes = require('./src/routes/promotion.routes');
const reportRoutes = require('./src/routes/report.routes');
// Konfigurasi CORS
const corsOptions = {
  origin: 'http://localhost:5173', // Pastikan port ini sesuai dengan Vite Anda
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true, // Penting jika Anda menggunakan cookies/session di masa depan
  optionsSuccessStatus: 204 // Untuk browser lama
};
app.use(cors(corsOptions));

// Middleware global
app.use(express.json()); // Mem-parsing body request JSON
app.use(express.urlencoded({ extended: true })); // Mem-parsing body form-urlencoded

// Menyajikan file statis dari folder 'public' (untuk gambar produk/profil)

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static('public'));
// --- Pendaftaran Semua Rute Aplikasi ---
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/products', require('./src/routes/product.routes'));
app.use('/api/transactions', require('./src/routes/transaction.routes'));
app.use('/api/dashboard', require('./src/routes/dashboard.routes'));
app.use('/api/users', require('./src/routes/user.routes'));
app.use('/api/profile', require('./src/routes/profile.routes'));
app.use('/api/product-logs', productLogRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/inventories', inventoryRoutes);
app.use('/api/stock-requests', stockRequestRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/reports', reportRoutes);


// Rute dasar untuk pengujian
app.get('/api', (req, res) => {
  res.json({ message: 'Selamat datang di API KasirPWA. Server berjalan dengan baik.' });
});

module.exports = app;