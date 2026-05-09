const catchAsync = require('../utils/catchAsync');
const MenuService = require('../services/menu.service');

/**
 * Menu Controller – thin layer, delegates to MenuService.
 */
const create = catchAsync(async (req, res) => {
  const menuItem = await MenuService.create(req.params.restaurantId, req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Menu item created successfully',
    data: { menuItem },
  });
});

const getAll = catchAsync(async (req, res) => {
  const result = await MenuService.getAll(req.params.restaurantId, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getById = catchAsync(async (req, res) => {
  const menuItem = await MenuService.getById(req.params.restaurantId, req.params.id);

  res.status(200).json({
    success: true,
    data: { menuItem },
  });
});

const update = catchAsync(async (req, res) => {
  const menuItem = await MenuService.update(
    req.params.restaurantId,
    req.params.id,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: 'Menu item updated successfully',
    data: { menuItem },
  });
});

const remove = catchAsync(async (req, res) => {
  await MenuService.delete(req.params.restaurantId, req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Menu item deleted successfully',
  });
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
};
