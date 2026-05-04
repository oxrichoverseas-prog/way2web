const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AdmissionReceipt = sequelize.define('admission_receipts', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  student_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  file_url: {
    type: DataTypes.STRING(500),
    allowNull: false
  }
});

module.exports = AdmissionReceipt;
