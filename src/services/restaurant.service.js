const { Op } = require('sequelize');
const { Restaurant, User, MenuItem } = require('../models');
const ApiError = require('../utils/ApiError');
const { getPagination, paginate } = require('../utils/pagination');

/**
 * Restaurant Service – all restaurant CRUD business logic.
 */
class RestaurantService {
  /**
   * Create a new restaurant.
   */
  static async create(data, ownerId) {
    const restaurant = await Restaurant.create({
      ...data,
      owner_id: ownerId,
    });

    return restaurant;
  }

  /**
   * Get all restaurants with filtering, searching, sorting, and pagination.
   */
  static async getAll(query) {
    const { page, limit, offset } = getPagination(query);

    // Build dynamic where clause
    const where = {};

    if (query.cuisine_type) {
      where.cuisine_type = { [Op.iLike]: `%${query.cuisine_type}%` };
    }

    if (query.is_active !== undefined) {
      where.is_active = query.is_active;
    }

    if (query.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${query.search}%` } },
        { description: { [Op.iLike]: `%${query.search}%` } },
        { address: { [Op.iLike]: `%${query.search}%` } },
      ];
    }

    const sortBy = query.sort_by || 'created_at';
    const order = query.order || 'DESC';

    const result = await Restaurant.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, order]],
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    return paginate(result, page, limit);
  }

  /**
   * Get a single restaurant by ID with its menu items.
   */
  static async getById(id) {
    const restaurant = await Restaurant.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: MenuItem,
          as: 'menuItems',
          where: { is_available: true },
          required: false,
          order: [['category', 'ASC'], ['name', 'ASC']],
        },
      ],
    });

    if (!restaurant) {
      throw ApiError.notFound('Restaurant not found');
    }

    return restaurant;
  }

  /**
   * Update a restaurant.
   * Only the owner or admin can update.
   */
  static async update(id, data, user) {
    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      throw ApiError.notFound('Restaurant not found');
    }

    // Authorization check: owner or admin
    if (user.role !== 'admin' && restaurant.owner_id !== user.id) {
      throw ApiError.forbidden('You can only update your own restaurants');
    }

    await restaurant.update(data);
    return restaurant;
  }

  /**
   * Delete a restaurant (and cascade to menu items).
   */
  static async delete(id, user) {
    const restaurant = await Restaurant.findByPk(id);

    if (!restaurant) {
      throw ApiError.notFound('Restaurant not found');
    }

    // Authorization check
    if (user.role !== 'admin' && restaurant.owner_id !== user.id) {
      throw ApiError.forbidden('You can only delete your own restaurants');
    }

    await restaurant.destroy();
  }

  /**
   * Get all restaurants owned by a specific user.
   */
  static async getByOwner(ownerId, query) {
    const { page, limit, offset } = getPagination(query);

    const result = await Restaurant.findAndCountAll({
      where: { owner_id: ownerId },
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return paginate(result, page, limit);
  }
}

module.exports = RestaurantService;
