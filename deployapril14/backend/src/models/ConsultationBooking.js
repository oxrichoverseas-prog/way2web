const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ConsultationBooking = sequelize.define('consultation_booking', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  full_name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  preferred_date: { type: DataTypes.STRING, allowNull: true },
  preferred_time: { type: DataTypes.STRING, allowNull: true },
  topic: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'pending' }, // pending, contacted, completed, cancelled
  admin_notes: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'consultation_bookings',
  timestamps: true,
  underscored: true,
});

module.exports = ConsultationBooking;
