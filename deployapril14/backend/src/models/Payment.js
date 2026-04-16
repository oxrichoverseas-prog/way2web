const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('payments', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  student_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'students', key: 'id' }
  },
  application_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'applications', key: 'id' }
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'USD'
  },
  gateway: {
    type: DataTypes.ENUM('razorpay', 'stripe', 'free'),
    allowNull: false
  },
  gateway_order_id: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  gateway_payment_id: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  gateway_signature: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('created', 'pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'created'
  },
  payment_method: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refunded_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  receipt_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
});

module.exports = Payment;
