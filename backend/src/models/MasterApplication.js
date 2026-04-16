const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MasterApplication = sequelize.define('master_applications', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  application_number: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING(30),
    defaultValue: 'pending_payment'
  },
  tracking_id: {
    type: DataTypes.STRING(30),
    unique: true,
    allowNull: true
  },
  payment_status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending'
  },
  payment_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  razorpay_payment_id: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  razorpay_order_id: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  student_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  referred_by_agent_id: {
    type: DataTypes.UUID,
    allowNull: true
  },

  // Personal Details
  full_name: { type: DataTypes.STRING(200), allowNull: false },
  date_of_birth: { type: DataTypes.STRING(20), allowNull: false },
  gender: { type: DataTypes.STRING(20), allowNull: false },
  nationality: { type: DataTypes.STRING(50), allowNull: false },
  resident_status: { type: DataTypes.STRING(30), allowNull: false },
  aadhar_number: { type: DataTypes.STRING(20), allowNull: false },
  email: { type: DataTypes.STRING(200), allowNull: false },
  mobile_numbers: { type: DataTypes.STRING(200), allowNull: false },
  alternate_mobile: { type: DataTypes.STRING(50), allowNull: true },

  // Address
  permanent_address: { type: DataTypes.TEXT, allowNull: false },
  correspondence_address: { type: DataTypes.TEXT, allowNull: true },

  // Parent/Guardian
  father_name: { type: DataTypes.STRING(200), allowNull: false },
  father_occupation: { type: DataTypes.STRING(200), allowNull: false },
  father_mobile: { type: DataTypes.STRING(50), allowNull: false },
  father_email: { type: DataTypes.STRING(200), allowNull: false },
  mother_name: { type: DataTypes.STRING(200), allowNull: false },
  mother_contact: { type: DataTypes.STRING(50), allowNull: true },

  // Academic - 10th
  tenth_school: { type: DataTypes.STRING(300), allowNull: false },
  tenth_board: { type: DataTypes.STRING(100), allowNull: false },
  tenth_year: { type: DataTypes.STRING(10), allowNull: false },
  tenth_percentage: { type: DataTypes.STRING(20), allowNull: false },

  // Academic - 12th
  twelfth_school: { type: DataTypes.STRING(300), allowNull: false },
  twelfth_board: { type: DataTypes.STRING(100), allowNull: false },
  twelfth_year: { type: DataTypes.STRING(20), allowNull: false },
  twelfth_stream: { type: DataTypes.STRING(50), allowNull: false },
  twelfth_first_year_marks: { type: DataTypes.STRING(30), allowNull: false },
  twelfth_total_percentage: { type: DataTypes.STRING(50), allowNull: false },

  // Program Preferences
  universities_count: { type: DataTypes.STRING(10), allowNull: false },
  university_1: { type: DataTypes.STRING(300), allowNull: false },
  university_2: { type: DataTypes.STRING(300), allowNull: true },
  university_3: { type: DataTypes.STRING(300), allowNull: true },
  university_4: { type: DataTypes.STRING(300), allowNull: true },
  university_5: { type: DataTypes.STRING(300), allowNull: true },
  university_6: { type: DataTypes.STRING(300), allowNull: true },
  university_7: { type: DataTypes.STRING(300), allowNull: true },
  university_8: { type: DataTypes.STRING(300), allowNull: true },
  university_9: { type: DataTypes.STRING(300), allowNull: true },
  university_10: { type: DataTypes.STRING(300), allowNull: true },
  course_preference: { type: DataTypes.STRING(200), allowNull: false },
  specialization: { type: DataTypes.STRING(200), allowNull: false },
  admission_mode: { type: DataTypes.STRING(100), allowNull: false },

  // Document file paths
  photo_path: { type: DataTypes.STRING(500), allowNull: true },
  signature_path: { type: DataTypes.STRING(500), allowNull: true },
  tenth_marksheet_path: { type: DataTypes.STRING(500), allowNull: true },
  twelfth_marksheet_path: { type: DataTypes.STRING(500), allowNull: true },
  transfer_certificate_path: { type: DataTypes.STRING(500), allowNull: true },
  migration_certificate_path: { type: DataTypes.STRING(500), allowNull: true },
  id_proof_path: { type: DataTypes.STRING(500), allowNull: true },

  // Additional
  hostel_requirement: { type: DataTypes.STRING(30), allowNull: false },
  declaration_agreed: { type: DataTypes.BOOLEAN, defaultValue: false },
  student_signature: { type: DataTypes.STRING(200), allowNull: false },
  parent_signature: { type: DataTypes.STRING(200), allowNull: true },

  // Admin notes
  admin_notes: { type: DataTypes.TEXT, allowNull: true },
}, {
  hooks: {
    beforeCreate: async (app) => {
      const count = await MasterApplication.count();
      const year = new Date().getFullYear();
      app.application_number = `W2V-MA-${year}-${String(count + 1).padStart(5, '0')}`;
      // Generate tracking ID: W2V + year last 2 digits + random 6 chars
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let trackId = `W2V${String(year).slice(-2)}`;
      for (let i = 0; i < 6; i++) trackId += chars.charAt(Math.floor(Math.random() * chars.length));
      app.tracking_id = trackId;
    }
  }
});

module.exports = MasterApplication;
