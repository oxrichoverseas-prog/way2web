const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Coupon = sequelize.define('coupon', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.STRING, allowNull: true },
  discount_type: { type: DataTypes.STRING, defaultValue: 'percentage' }, // percentage | flat
  discount_value: { type: DataTypes.FLOAT, allowNull: false },
  min_order_amount: { type: DataTypes.FLOAT, defaultValue: 0 },
  max_discount: { type: DataTypes.FLOAT, allowNull: true }, // cap for percentage coupons
  usage_limit: { type: DataTypes.INTEGER, defaultValue: 0 }, // 0 = unlimited
  used_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  per_user_limit: { type: DataTypes.INTEGER, defaultValue: 1 },
  valid_from: { type: DataTypes.DATE, allowNull: true },
  valid_until: { type: DataTypes.DATE, allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  applicable_to: { type: DataTypes.STRING, defaultValue: 'all' }, // all | specific_universities
  university_ids: { type: DataTypes.TEXT, allowNull: true }, // JSON array if applicable_to is specific
}, {
  tableName: 'coupons',
  timestamps: true,
  underscored: true,
});

module.exports = Coupon;
