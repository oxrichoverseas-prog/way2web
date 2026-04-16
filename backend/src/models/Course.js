const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Course = sequelize.define('courses', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  university_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'universities', key: 'id' }
  },
  name: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(350),
    allowNull: false
  },
  level: {
    type: DataTypes.ENUM('diploma', 'bachelors', 'masters', 'phd', 'certificate'),
    allowNull: false
  },
  department: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  duration: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  duration_years: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  curriculum: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  tuition_fee: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true
  },
  tuition_fee_currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  fee_per: {
    type: DataTypes.ENUM('year', 'semester', 'total'),
    defaultValue: 'year'
  },
  intake_months: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  eligibility: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  language: {
    type: DataTypes.STRING(50),
    defaultValue: 'English'
  },
  mode: {
    type: DataTypes.ENUM('full_time', 'part_time', 'online', 'hybrid'),
    defaultValue: 'full_time'
  },
  seats_available: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

module.exports = Course;
