const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CartItem = sequelize.define('cart_items', {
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
  application_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  fee_currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  }
});

const LoanRequest = sequelize.define('loan_requests', {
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
  university_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'universities', key: 'id' }
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  purpose: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'under_review', 'approved', 'rejected', 'disbursed'),
    defaultValue: 'pending'
  },
  documents: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  reviewed_by: {
    type: DataTypes.UUID,
    allowNull: true
  },
  reviewed_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

const Lead = sequelize.define('leads', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING(30),
    allowNull: true
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  source: {
    type: DataTypes.ENUM('website', 'meta_ads', 'whatsapp', 'manual', 'referral', 'google_ads', 'other'),
    defaultValue: 'website'
  },
  stage: {
    type: DataTypes.ENUM(
      'new_lead', 'contacted', 'interested', 'application_started',
      'application_submitted', 'offer_received', 'enrolled', 'lost'
    ),
    defaultValue: 'new_lead'
  },
  assigned_to: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'admins', key: 'id' }
  },
  interested_in: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  activities: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  last_contacted: {
    type: DataTypes.DATE,
    allowNull: true
  },
  converted_student_id: {
    type: DataTypes.UUID,
    allowNull: true
  }
});

const Message = sequelize.define('messages', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sender_type: {
    type: DataTypes.ENUM('student', 'admin', 'system'),
    allowNull: false
  },
  sender_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  receiver_type: {
    type: DataTypes.ENUM('student', 'admin'),
    allowNull: false
  },
  receiver_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  subject: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  attachments: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

const Notification = sequelize.define('notifications', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_type: {
    type: DataTypes.ENUM('student', 'admin', 'agent'),
    allowNull: false
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('info', 'success', 'warning', 'error', 'payment', 'application', 'wallet', 'referral', 'withdrawal'),
    defaultValue: 'info'
  },
  data: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

module.exports = { CartItem, LoanRequest, Lead, Message, Notification };
