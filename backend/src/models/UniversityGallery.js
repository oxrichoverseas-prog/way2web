const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UniversityGallery = sequelize.define('university_gallery', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  university_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  caption: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

module.exports = UniversityGallery;
