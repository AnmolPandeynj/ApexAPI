const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MenuItem = sequelize.define(
    'MenuItem',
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
          notEmpty: { msg: 'Menu item name is required' },
          len: { args: [2, 200], msg: 'Name must be between 2 and 200 characters' },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          isDecimal: { msg: 'Price must be a valid number' },
          min: { args: [0], msg: 'Price must be positive' },
        },
      },
      category: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Category is required' },
        },
      },
      image_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
        validate: {
          isUrl: { msg: 'Must be a valid URL' },
        },
      },
      is_vegetarian: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      restaurant_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'restaurants',
          key: 'id',
        },
      },
    },
    {
      tableName: 'menu_items',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['restaurant_id'] },
        { fields: ['category'] },
        { fields: ['is_available'] },
        { fields: ['price'] },
      ],
    }
  );

  return MenuItem;
};
