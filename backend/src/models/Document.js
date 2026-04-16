const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Document = sequelize.define('documents', {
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
  application_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'applications', key: 'id' }
  },
  type: {
    type: DataTypes.ENUM(
      'passport', 'photo', 'certificate_10th', 'certificate_12th',
      'bachelors_degree', 'masters_degree', 'transcript',
      'sop', 'recommendation_letter', 'resume', 'ielts',
      'toefl', 'gre', 'gmat', 'sat', 'other'
    ),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  original_name: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  file_path: {
    type: DataTypes.STRING(1000),
    allowNull: false
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  verified_by: {
    type: DataTypes.UUID,
    allowNull: true
  },
  verified_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Document;
