const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const University = sequelize.define('universities', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(350),
    allowNull: false,
    unique: true
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  naac_rating: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  overview: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  logo: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  banner_image: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  website: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  application_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  ranking: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  ranking_source: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('public', 'private', 'deemed'),
    defaultValue: 'public'
  },
  accreditation: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  established_year: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  application_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  application_fee_currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  tuition_fee_min: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true
  },
  tuition_fee_max: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: true
  },
  tuition_fee_currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  scholarships_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  scholarship_details: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  required_documents: {
    type: DataTypes.JSON,
    defaultValue: ['passport', 'transcripts', 'certificates', 'sop', 'recommendation_letters']
  },
  admission_requirements: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  intake_months: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  accommodation_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  campus_facilities: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  highlights: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  scholarships_data: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  documents_data: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  fees_data: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  contact_email: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  contact_phone: {
    type: DataTypes.STRING(30),
    allowNull: true
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  show_on_home_scroll: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  total_students: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  commission_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  commission_level_1: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  commission_level_2: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  commission_level_3: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  acceptance_rate: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  facilities: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  highest_package: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  average_package: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  placement_highlight: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  lowest_package: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  meta_title: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  meta_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  video_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  indexes: [
    { fields: ['country'] },
    { fields: ['state'] },
    { fields: ['type'] },
    { fields: ['is_featured'] },
    { fields: ['is_active'] },
    { fields: ['ranking'] },
    { fields: ['tuition_fee_min'] },
    { fields: ['tuition_fee_max'] }
  ]
});

module.exports = University;
