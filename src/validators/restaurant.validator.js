const Joi = require('joi');

const createRestaurant = Joi.object({
  name: Joi.string().trim().min(2).max(200).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must not exceed 200 characters',
    'any.required': 'Restaurant name is required',
  }),
  description: Joi.string().trim().max(2000).allow('', null),
  cuisine_type: Joi.string().trim().max(100).required().messages({
    'any.required': 'Cuisine type is required',
  }),
  address: Joi.string().trim().max(500).required().messages({
    'any.required': 'Address is required',
  }),
  phone: Joi.string()
    .trim()
    .max(20)
    .pattern(/^[+]?[\d\s()-]+$/)
    .allow('', null)
    .messages({
      'string.pattern.base': 'Phone must be a valid phone number',
    }),
  email: Joi.string().email().allow('', null),
  rating: Joi.number().min(0).max(5).precision(1).allow(null),
  is_active: Joi.boolean().default(true),
  opening_hours: Joi.object().allow(null),
});

const updateRestaurant = Joi.object({
  name: Joi.string().trim().min(2).max(200),
  description: Joi.string().trim().max(2000).allow('', null),
  cuisine_type: Joi.string().trim().max(100),
  address: Joi.string().trim().max(500),
  phone: Joi.string()
    .trim()
    .max(20)
    .pattern(/^[+]?[\d\s()-]+$/)
    .allow('', null),
  email: Joi.string().email().allow('', null),
  rating: Joi.number().min(0).max(5).precision(1).allow(null),
  is_active: Joi.boolean(),
  opening_hours: Joi.object().allow(null),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const queryRestaurants = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  cuisine_type: Joi.string().trim(),
  is_active: Joi.boolean(),
  search: Joi.string().trim().max(200),
  sort_by: Joi.string().valid('name', 'rating', 'created_at').default('created_at'),
  order: Joi.string().valid('ASC', 'DESC').default('DESC'),
});

module.exports = {
  createRestaurant,
  updateRestaurant,
  queryRestaurants,
};
