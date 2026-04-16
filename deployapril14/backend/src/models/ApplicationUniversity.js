const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ApplicationUniversity = sequelize.define('application_universities', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  application_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'applications', key: 'id' }
  },
  university_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'universities', key: 'id' }
  },
  course_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'courses', key: 'id' }
  },
  status: {
    type: DataTypes.ENUM(
      'pending', 'submitted', 'under_review', 'accepted',
      'rejected', 'waitlisted', 'enrolled', 'withdrawn'
    ),
    defaultValue: 'pending'
  },
  application_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  fee_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  bot_submission_status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'failed', 'manual_required'),
    defaultValue: 'pending'
  },
  bot_submission_log: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  confirmation_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  university_response: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  submitted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  response_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = ApplicationUniversity;
