const { Sequelize } = require('sequelize');
const config = require('../config/environment');
const logger = require('../utils/logger');

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'postgres',
  logging: config.env === 'development' ? (msg) => logger.debug(msg) : false,
  pool: {
    max: config.env === 'production' ? 20 : 10,
    min: 2,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true,
  },
});

// ─── Model Imports ────────────────────────────────────
const UserModel = require('./user.model');
const RestaurantModel = require('./restaurant.model');
const MenuItemModel = require('./menuItem.model');

// ─── Initialize Models ───────────────────────────────
const User = UserModel(sequelize);
const Restaurant = RestaurantModel(sequelize);
const MenuItem = MenuItemModel(sequelize);

// ─── Associations ─────────────────────────────────────
// A user (owner) can have many restaurants
User.hasMany(Restaurant, { foreignKey: 'owner_id', as: 'restaurants' });
Restaurant.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// A restaurant has many menu items
Restaurant.hasMany(MenuItem, { foreignKey: 'restaurant_id', as: 'menuItems' });
MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// ─── Connection Test ──────────────────────────────────
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ PostgreSQL connected successfully');
  } catch (error) {
    logger.error('❌ Unable to connect to PostgreSQL:', error);
    process.exit(1);
  }
};

module.exports = {
  sequelize,
  connectDB,
  User,
  Restaurant,
  MenuItem,
};
