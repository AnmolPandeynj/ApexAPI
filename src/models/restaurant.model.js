const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Restaurant = sequelize.define(
    'Restaurant',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Restaurant name is required' },
          len: { args: [2, 200], msg: 'Name must be between 2 and 200 characters' },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      cuisine_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Cuisine type is required' },
        },
      },
      address: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Address is required' },
        },
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isEmail: { msg: 'Must be a valid email address' },
        },
      },
      rating: {
        type: DataTypes.DECIMAL(2, 1),
        allowNull: true,
        defaultValue: 0.0,
        validate: {
          min: { args: [0], msg: 'Rating must be at least 0' },
          max: { args: [5], msg: 'Rating cannot exceed 5' },
        },
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      opening_hours: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
      owner_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
    },
    {
      tableName: 'restaurants',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['cuisine_type'] },
        { fields: ['is_active'] },
        { fields: ['owner_id'] },
        { fields: ['rating'] },
      ],
    }
  );

  return Restaurant;
};
