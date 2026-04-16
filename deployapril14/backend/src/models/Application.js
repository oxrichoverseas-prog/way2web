const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Application = sequelize.define('applications', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  student_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'students', key: 'id' }
  },
  application_number: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM(
      'draft', 'submitted', 'processing', 'under_review',
      'accepted', 'rejected', 'waitlisted', 'withdrawn'
    ),
    defaultValue: 'draft'
  },
  personal_details: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  academic_history: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  test_scores: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  statement_of_purpose: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  additional_info: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  total_fee: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  fee_currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'partial', 'completed', 'refunded'),
    defaultValue: 'pending'
  },
  submitted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

// Generate application number before creation
Application.beforeCreate(async (app) => {
  const count = await Application.count();
  const year = new Date().getFullYear();
  app.application_number = `W2V-${year}-${String(count + 1).padStart(6, '0')}`;
});

module.exports = Application;
