const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Promotion = sequelize.define('Promotion', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false }, // Cth: "Promo Es Teh Beli 3 Gratis 1"
  type: {
    type: DataTypes.ENUM('BUY_X_GET_Y_FREE'),
    allowNull: false
  },
  buyQuantity: { type: DataTypes.INTEGER, allowNull: false }, // Cth: 3
  getQuantity: { type: DataTypes.INTEGER, allowNull: false }, // Cth: 1
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  startDate: { type: DataTypes.DATE, allowNull: true },
  endDate: { type: DataTypes.DATE, allowNull: true },
  // productId akan ditambahkan via asosiasi
}, { timestamps: true });

module.exports = Promotion;