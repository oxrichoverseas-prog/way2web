const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Agent = sequelize.define('agents', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  full_name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  mobile_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  experience: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  id_proof_url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'FROZEN'),
    defaultValue: 'PENDING'
  },
  wallet_balance: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  ip_address: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  device_info: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Agent;
