const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductLog = sequelize.define('ProductLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  productName: { // Simpan nama produk saat itu untuk referensi
    type: DataTypes.STRING,
    allowNull: false
  },
  action: { // 'CREATED', 'UPDATED', 'DELETED'
    type: DataTypes.STRING,
    allowNull: false
  },
  details: { // Simpan detail perubahan dalam format JSON
    type: DataTypes.JSON,
    allowNull: true
  }
  // userId (pelaku) akan ditambahkan via asosiasi
}, {
  timestamps: true,
  updatedAt: false // Kita hanya butuh createdAt untuk log
});

module.exports = ProductLog;