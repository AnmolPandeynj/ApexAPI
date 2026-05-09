const express = require('express');
const router = express.Router({ mergeParams: true });
const menuController = require('../controllers/menu.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const menuValidator = require('../validators/menu.validator');

/**
 * @swagger
 * tags:
 *   name: Menu Items
 *   description: Menu item management (nested under restaurants)
 */

/**
 * @swagger
 * /restaurants/{restaurantId}/menu:
 *   get:
 *     summary: Get all menu items for a restaurant
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_vegetarian
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: is_available
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: min_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [name, price, category, created_at]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *     responses:
 *       200:
 *         description: List of menu items
 *       404:
 *         description: Restaurant not found
 */
router.get(
  '/',
  validate(menuValidator.queryMenuItems, 'query'),
  menuController.getAll
);

/**
 * @swagger
 * /restaurants/{restaurantId}/menu/{id}:
 *   get:
 *     summary: Get a menu item by ID
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Menu item details
 *       404:
 *         description: Menu item not found
 */
router.get('/:id', menuController.getById);

/**
 * @swagger
 * /restaurants/{restaurantId}/menu:
 *   post:
 *     summary: Create a menu item
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurantId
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
 *             required: [name, price, category]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Truffle Risotto
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *                 example: 28.99
 *               category:
 *                 type: string
 *                 example: Main Course
 *               image_url:
 *                 type: string
 *               is_vegetarian:
 *                 type: boolean
 *               is_available:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Menu item created
 *       400:
 *         description: Validation error
 *       403:
 *         description: Not the restaurant owner
 */
router.post(
  '/',
  authenticate,
  authorize('owner', 'admin'),
  validate(menuValidator.createMenuItem),
  menuController.create
);

/**
 * @swagger
 * /restaurants/{restaurantId}/menu/{id}:
 *   put:
 *     summary: Update a menu item
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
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
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *               image_url:
 *                 type: string
 *               is_vegetarian:
 *                 type: boolean
 *               is_available:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Menu item updated
 *       403:
 *         description: Not the restaurant owner
 *       404:
 *         description: Menu item not found
 */
router.put(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  validate(menuValidator.updateMenuItem),
  menuController.update
);

/**
 * @swagger
 * /restaurants/{restaurantId}/menu/{id}:
 *   delete:
 *     summary: Delete a menu item
 *     tags: [Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Menu item deleted
 *       403:
 *         description: Not the restaurant owner
 *       404:
 *         description: Menu item not found
 */
router.delete(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  menuController.remove
);

module.exports = router;
