const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// Stores Meta API configuration
const WhatsAppConfig = sequelize.define('whatsapp_config', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  phone_number_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Meta Cloud API Phone Number ID'
  },
  access_token: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Meta permanent access token'
  },
  business_account_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'WhatsApp Business Account ID'
  },
  verify_token: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Webhook verify token for incoming messages'
  },
  api_version: {
    type: DataTypes.STRING(10),
    defaultValue: 'v21.0',
    comment: 'Meta Graph API version'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Master toggle: enable/disable all WhatsApp messaging'
  },
  admin_phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Admin phone number to receive alerts (with country code, e.g. 919876543210)'
  },
  default_country_code: {
    type: DataTypes.STRING(5),
    defaultValue: '91',
    comment: 'Default country code for phone numbers'
  }
});

// Toggle configuration for each notification type
const WhatsAppAlert = sequelize.define('whatsapp_alerts', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  alert_key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: 'Unique key identifying this alert type, e.g. student_signup_otp'
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'Category grouping: auth, application, agent, admin, payment'
  },
  label: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Human-readable name for the alert'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Description of when this alert fires'
  },
  is_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Toggle on/off for this specific alert'
  },
  send_to_user: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Send to the user involved (student/agent)'
  },
  send_to_admin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Also send a copy to admin'
  },
  message_template: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Custom message template with {{variable}} placeholders'
  }
});

// Log of all sent WhatsApp messages
const WhatsAppLog = sequelize.define('whatsapp_logs', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  alert_key: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  phone_number: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('sent', 'delivered', 'read', 'failed'),
    defaultValue: 'sent'
  },
  wa_message_id: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'WhatsApp message ID returned by Meta API'
  },
  error_message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional context data'
  }
}, {
  indexes: [
    { fields: ['alert_key'] },
    { fields: ['phone_number'] },
    { fields: ['status'] }
  ]
});

module.exports = { WhatsAppConfig, WhatsAppAlert, WhatsAppLog };
