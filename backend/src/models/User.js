const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'manager', 'kasir'),
    allowNull: false,
    defaultValue: 'kasir'
  },
  profilePictureUrl: {
    type: DataTypes.STRING,
    allowNull: true // Boleh kosong/null
  },
  locationId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Boleh null untuk Administrator
        references: {
          model: 'Locations', // Nama tabel
          key: 'id'
        }
  }
}, {
  // Opsi tambahan
  timestamps: true,
  hooks: {
    // Hook ini akan berjalan sebelum user dibuat atau diupdate
    beforeSave: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// Instance method untuk membandingkan password
User.prototype.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
}

module.exports = User;