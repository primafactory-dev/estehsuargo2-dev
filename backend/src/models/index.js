'use strict';

const Sequelize = require('sequelize');
const sequelize = require('../config/database'); // Menggunakan koneksi langsung

const db = {};

// --- 1. Impor Semua Model ---
const User = require('./User');
const Product = require('./Product');
const Location = require('./Location');
const Transaction = require('./Transaction');
const TransactionDetail = require('./TransactionDetail');
const Inventory = require('./Inventory');
const ProductLog = require('./ProductLog');
const StockRequest = require('./StockRequest');
const Promotion = require('./Promotion');

// --- 2. Daftarkan Semua Model ke Objek 'db' ---
db.users = User;
db.products = Product;
db.locations = Location;
db.transactions = Transaction;
db.transactionDetails = TransactionDetail;
db.inventories = Inventory;
db.productLogs = ProductLog;
db.stockRequests = StockRequest;
db.promotions = Promotion;

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// --- 3. Definisikan Semua Relasi/Asosiasi ---

// Relasi User <-> Lokasi
db.locations.hasMany(db.users, { foreignKey: 'locationId' });
db.users.belongsTo(db.locations, { foreignKey: 'locationId' });

// Relasi Transaksi
db.users.hasMany(db.transactions, { foreignKey: 'userId' });
db.transactions.belongsTo(db.users, { foreignKey: 'userId' });

db.transactions.hasMany(db.transactionDetails, { foreignKey: 'transactionId' });
db.transactionDetails.belongsTo(db.transactions, { foreignKey: 'transactionId' });

db.products.hasMany(db.transactionDetails, { foreignKey: 'productId' });
db.transactionDetails.belongsTo(db.products, { foreignKey: 'productId' });

// Relasi Inventaris (Stok)
db.products.hasMany(db.inventories, { foreignKey: 'productId' });
db.inventories.belongsTo(db.products, { foreignKey: 'productId' });

db.locations.hasMany(db.inventories, { foreignKey: 'locationId' });
db.inventories.belongsTo(db.locations, { foreignKey: 'locationId' });

// Relasi Log Produk
db.users.hasMany(db.productLogs, { foreignKey: 'userId' });
db.productLogs.belongsTo(db.users, { foreignKey: 'userId' });

// PERBAIKAN: Menambahkan relasi ProductLog ke Product
db.products.hasMany(db.productLogs, { foreignKey: 'productId' });
db.productLogs.belongsTo(db.products, { foreignKey: 'productId' });

// Relasi Promo
db.products.hasMany(db.promotions, { foreignKey: 'productId' });
db.promotions.belongsTo(db.products, { foreignKey: 'productId' });

// Relasi Permintaan Stok
db.products.hasMany(db.stockRequests, { as: 'StockRequests', foreignKey: 'productId' });
db.stockRequests.belongsTo(db.products, { foreignKey: 'productId' });

db.locations.hasMany(db.stockRequests, { foreignKey: 'locationId' });
db.stockRequests.belongsTo(db.locations, { foreignKey: 'locationId' });

db.users.hasMany(db.stockRequests, { as: 'CreatedRequests', foreignKey: 'requesterId' });
db.stockRequests.belongsTo(db.users, { as: 'Requester', foreignKey: 'requesterId' });

db.users.hasMany(db.stockRequests, { as: 'HandledRequests', foreignKey: 'approverId' });
db.stockRequests.belongsTo(db.users, { as: 'Approver', foreignKey: 'approverId' });


// --- Hapus Blok Kode yang Tidak Perlu ---
// Blok Object.keys(db).forEach(...) dihapus karena kita mendefinisikan relasi secara manual.
// Blok relasi many-to-many (belongsToMany) juga dihapus karena tidak perlu.
// Relasi hasMany/belongsTo yang sudah kita definisikan sudah cukup untuk semua query kita.
// Sequelize akan secara otomatis memahami hubungan 'through' dari relasi langsung ini.

module.exports = db;