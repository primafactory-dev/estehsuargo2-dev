const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TransactionDetail = sequelize.define('TransactionDetail', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  priceAtTransaction: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  originalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  appliedDiscountPercent: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  notes: {
    type: DataTypes.STRING,
    allowNull: true
  }
  // transactionId dan productId akan ditambahkan secara otomatis oleh relasi
}, {
  timestamps: false
});

module.exports = TransactionDetail;