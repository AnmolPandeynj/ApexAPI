const { Op } = require('sequelize');
const { MenuItem, Restaurant } = require('../models');
const ApiError = require('../utils/ApiError');
const { getPagination, paginate } = require('../utils/pagination');

/**
 * Menu Service – all menu item CRUD business logic.
 */
class MenuService {
  /**
   * Verify restaurant exists and user has ownership rights.
   */
  static async #verifyRestaurantAccess(restaurantId, user) {
    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      throw ApiError.notFound('Restaurant not found');
    }

    if (user.role !== 'admin' && restaurant.owner_id !== user.id) {
      throw ApiError.forbidden('You can only manage menu items for your own restaurants');
    }

    return restaurant;
  }

  /**
   * Create a new menu item for a restaurant.
   */
  static async create(restaurantId, data, user) {
    await this.#verifyRestaurantAccess(restaurantId, user);

    const menuItem = await MenuItem.create({
      ...data,
      restaurant_id: restaurantId,
    });

    return menuItem;
  }

  /**
   * Get all menu items for a restaurant with filtering and pagination.
   */
  static async getAll(restaurantId, query) {
    // Verify restaurant exists
    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      throw ApiError.notFound('Restaurant not found');
    }

    const { page, limit, offset } = getPagination(query);

    // Build dynamic where clause
    const where = { restaurant_id: restaurantId };

    if (query.category) {
      where.category = { [Op.iLike]: `%${query.category}%` };
    }

    if (query.is_vegetarian !== undefined) {
      where.is_vegetarian = query.is_vegetarian;
    }

    if (query.is_available !== undefined) {
      where.is_available = query.is_available;
    }

    if (query.min_price !== undefined || query.max_price !== undefined) {
      where.price = {};
      if (query.min_price !== undefined) where.price[Op.gte] = query.min_price;
      if (query.max_price !== undefined) where.price[Op.lte] = query.max_price;
    }

    if (query.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${query.search}%` } },
        { description: { [Op.iLike]: `%${query.search}%` } },
      ];
    }

    const sortBy = query.sort_by || 'created_at';
    const order = query.order || 'ASC';

    const result = await MenuItem.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, order]],
    });

    return paginate(result, page, limit);
  }

  /**
   * Get a single menu item by ID.
   */
  static async getById(restaurantId, menuItemId) {
    const menuItem = await MenuItem.findOne({
      where: { id: menuItemId, restaurant_id: restaurantId },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'cuisine_type'],
        },
      ],
    });

    if (!menuItem) {
      throw ApiError.notFound('Menu item not found');
    }

    return menuItem;
  }

  /**
   * Update a menu item.
   */
  static async update(restaurantId, menuItemId, data, user) {
    await this.#verifyRestaurantAccess(restaurantId, user);

    const menuItem = await MenuItem.findOne({
      where: { id: menuItemId, restaurant_id: restaurantId },
    });

    if (!menuItem) {
      throw ApiError.notFound('Menu item not found');
    }

    await menuItem.update(data);
    return menuItem;
  }

  /**
   * Delete a menu item.
   */
  static async delete(restaurantId, menuItemId, user) {
    await this.#verifyRestaurantAccess(restaurantId, user);

    const menuItem = await MenuItem.findOne({
      where: { id: menuItemId, restaurant_id: restaurantId },
    });

    if (!menuItem) {
      throw ApiError.notFound('Menu item not found');
    }

    await menuItem.destroy();
  }
}

module.exports = MenuService;
