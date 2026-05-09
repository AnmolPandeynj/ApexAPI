const Joi = require('joi');

const createMenuItem = Joi.object({
  name: Joi.string().trim().min(2).max(200).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must not exceed 200 characters',
    'any.required': 'Menu item name is required',
  }),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Price must be a positive number',
    'any.required': 'Price is required',
  }),
  category: Joi.string().trim().max(100).required().messages({
    'any.required': 'Category is required',
  }),
  image_url: Joi.string().uri().allow('', null),
  is_vegetarian: Joi.boolean().default(false),
  is_available: Joi.boolean().default(true),
});

const updateMenuItem = Joi.object({
  name: Joi.string().trim().min(2).max(200),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().positive().precision(2),
  category: Joi.string().trim().max(100),
  image_url: Joi.string().uri().allow('', null),
  is_vegetarian: Joi.boolean(),
  is_available: Joi.boolean(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const queryMenuItems = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  category: Joi.string().trim(),
  is_vegetarian: Joi.boolean(),
  is_available: Joi.boolean(),
  min_price: Joi.number().min(0),
  max_price: Joi.number().min(0),
  search: Joi.string().trim().max(200),
  sort_by: Joi.string().valid('name', 'price', 'category', 'created_at').default('created_at'),
  order: Joi.string().valid('ASC', 'DESC').default('ASC'),
});

module.exports = {
  createMenuItem,
  updateMenuItem,
  queryMenuItems,
};
