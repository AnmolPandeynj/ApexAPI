const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const restaurantRoutes = require('./restaurant.routes');
const menuRoutes = require('./menu.routes');

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Restaurant API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

// ─── Route Mounting ───────────────────────────────────
router.use('/auth', authRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/restaurants/:restaurantId/menu', menuRoutes);

module.exports = router;
