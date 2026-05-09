const catchAsync = require('../utils/catchAsync');
const RestaurantService = require('../services/restaurant.service');

/**
 * Restaurant Controller – thin layer, delegates to RestaurantService.
 */
const create = catchAsync(async (req, res) => {
  const restaurant = await RestaurantService.create(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: 'Restaurant created successfully',
    data: { restaurant },
  });
});

const getAll = catchAsync(async (req, res) => {
  const result = await RestaurantService.getAll(req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getById = catchAsync(async (req, res) => {
  const restaurant = await RestaurantService.getById(req.params.id);

  res.status(200).json({
    success: true,
    data: { restaurant },
  });
});

const update = catchAsync(async (req, res) => {
  const restaurant = await RestaurantService.update(req.params.id, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Restaurant updated successfully',
    data: { restaurant },
  });
});

const remove = catchAsync(async (req, res) => {
  await RestaurantService.delete(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Restaurant deleted successfully',
  });
});

const getMyRestaurants = catchAsync(async (req, res) => {
  const result = await RestaurantService.getByOwner(req.user.id, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  getMyRestaurants,
};
