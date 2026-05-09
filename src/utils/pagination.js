/**
 * Build pagination metadata and Sequelize query options.
 *
 * @param {object} query - Express req.query
 * @param {number} query.page  - Current page (default 1)
 * @param {number} query.limit - Items per page (default 10, max 100)
 * @returns {{ offset: number, limit: number, page: number }}
 */
const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Format paginated response.
 *
 * @param {object} data - Sequelize findAndCountAll result
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {object}
 */
const paginate = (data, page, limit) => {
  const { count: totalItems, rows: items } = data;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = { getPagination, paginate };
