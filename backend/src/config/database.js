const { Sequelize } = require('sequelize');
require('dotenv').config(); // Pastikan baris ini ada untuk memuat file .env

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT 
    // Pastikan di .env Anda ada DB_DIALECT=mysql
  }
);

module.exports = sequelize;