const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Setting = sequelize.define('settings', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('string', 'json', 'boolean', 'number'),
    defaultValue: 'string'
  },
  category: {
    type: DataTypes.STRING(50),
    defaultValue: 'general'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
});

module.exports = Setting;
