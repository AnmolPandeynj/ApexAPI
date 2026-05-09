const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurant.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const restaurantValidator = require('../validators/restaurant.validator');

/**
 * @swagger
 * tags:
 *   name: Restaurants
 *   description: Restaurant management
 */

/**
 * @swagger
 * /restaurants:
 *   get:
 *     summary: Get all restaurants (public)
 *     tags: [Restaurants]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: cuisine_type
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, description, or address
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [name, rating, created_at]
 *           default: created_at
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *     responses:
 *       200:
 *         description: List of restaurants
 */
router.get(
  '/',
  validate(restaurantValidator.queryRestaurants, 'query'),
  restaurantController.getAll
);

/**
 * @swagger
 * /restaurants/my:
 *   get:
 *     summary: Get restaurants owned by the current user
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's restaurants
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/my',
  authenticate,
  authorize('owner', 'admin'),
  restaurantController.getMyRestaurants
);

/**
 * @swagger
 * /restaurants/{id}:
 *   get:
 *     summary: Get a restaurant by ID (with menu)
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Restaurant details with menu items
 *       404:
 *         description: Restaurant not found
 */
router.get('/:id', restaurantController.getById);

/**
 * @swagger
 * /restaurants:
 *   post:
 *     summary: Create a new restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, cuisine_type, address]
 *             properties:
 *               name:
 *                 type: string
 *                 example: The Golden Spoon
 *               description:
 *                 type: string
 *               cuisine_type:
 *                 type: string
 *                 example: Italian
 *               address:
 *                 type: string
 *                 example: 123 Gourmet Ave
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               opening_hours:
 *                 type: object
 *     responses:
 *       201:
 *         description: Restaurant created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (user role not allowed)
 */
router.post(
  '/',
  authenticate,
  authorize('owner', 'admin'),
  validate(restaurantValidator.createRestaurant),
  restaurantController.create
);

/**
 * @swagger
 * /restaurants/{id}:
 *   put:
 *     summary: Update a restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               cuisine_type:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *               rating:
 *                 type: number
 *               is_active:
 *                 type: boolean
 *               opening_hours:
 *                 type: object
 *     responses:
 *       200:
 *         description: Restaurant updated
 *       403:
 *         description: Not the owner
 *       404:
 *         description: Restaurant not found
 */
router.put(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  validate(restaurantValidator.updateRestaurant),
  restaurantController.update
);

/**
 * @swagger
 * /restaurants/{id}:
 *   delete:
 *     summary: Delete a restaurant
 *     tags: [Restaurants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Restaurant deleted
 *       403:
 *         description: Not the owner
 *       404:
 *         description: Restaurant not found
 */
router.delete(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  restaurantController.remove
);

module.exports = router;
