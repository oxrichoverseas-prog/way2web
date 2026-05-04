const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PredictorLead = sequelize.define('predictor_leads', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  
  // Basic Info
  full_name: { type: DataTypes.STRING, allowNull: false },
  mobile_number: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING },
  state: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },

  // Academic Info
  tenth_percentage: { type: DataTypes.FLOAT },
  twelfth_percentage: { type: DataTypes.FLOAT },
  entrance_exam: { type: DataTypes.STRING }, // EAMCET, JEE, NEET, etc.
  other_entrance_exam: { type: DataTypes.STRING },
  entrance_rank: { type: DataTypes.INTEGER },
  entrance_score: { type: DataTypes.FLOAT },

  // Preferences
  preferred_course: { type: DataTypes.STRING }, // B.Tech, MBA, BBA etc.
  budget_min: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  budget_max: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  preferred_location: { type: DataTypes.STRING },
  college_type: { type: DataTypes.ENUM('any', 'private', 'government'), defaultValue: 'any' },

  // OTP
  otp_code: { type: DataTypes.STRING },
  otp_expires_at: { type: DataTypes.DATE },
  is_verified: { type: DataTypes.BOOLEAN, defaultValue: false },

  // Results
  results: { type: DataTypes.JSON }, // Store matched colleges
  prediction_count: { type: DataTypes.INTEGER, defaultValue: 0 },

  // Lead tracking
  status: { type: DataTypes.ENUM('new', 'contacted', 'interested', 'enrolled', 'lost'), defaultValue: 'new' },
  ip_address: { type: DataTypes.STRING },
  device_info: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT },
});

module.exports = PredictorLead;
