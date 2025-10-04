const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StockRequest = sequelize.define('StockRequest', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  quantity: { // Jumlah yang diminta
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: { // 'PENDING', 'APPROVED', 'REJECTED'
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
    allowNull: false,
    defaultValue: 'PENDING'
  },
  notes: { // Catatan dari Manager (opsional)
    type: DataTypes.TEXT,
    allowNull: true
  },
  // productId, locationId, requesterId (user yg request), approverId (admin yg approve)
  // akan ditambahkan via asosiasi
}, {
  timestamps: true
});

module.exports = StockRequest;