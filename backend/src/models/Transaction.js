const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  totalAmount: {
    type: DataTypes.DECIMAL(12, 2), // Total belanja, misal 1500000.00
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'qris'),
    allowNull: false,
    defaultValue: 'cash' // Defaultnya adalah cash
  },
  discountsApplied: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
  // userId akan ditambahkan secara otomatis oleh Sequelize via asosiasi
}, {
  timestamps: true
});

module.exports = Transaction;