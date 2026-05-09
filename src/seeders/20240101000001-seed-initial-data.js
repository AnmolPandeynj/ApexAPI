'use strict';

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const adminId = uuidv4();
    const ownerId = uuidv4();
    const userId = uuidv4();

    const hashedPassword = await bcrypt.hash('password123', 12);

    // ─── Seed Users ─────────────────────────────────────
    await queryInterface.bulkInsert('users', [
      {
        id: adminId,
        name: 'Admin User',
        email: 'admin@restaurant.com',
        password: hashedPassword,
        role: 'admin',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: ownerId,
        name: 'Restaurant Owner',
        email: 'owner@restaurant.com',
        password: hashedPassword,
        role: 'owner',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: userId,
        name: 'Regular User',
        email: 'user@restaurant.com',
        password: hashedPassword,
        role: 'user',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    // ─── Seed Restaurants ───────────────────────────────
    const restaurant1Id = uuidv4();
    const restaurant2Id = uuidv4();

    await queryInterface.bulkInsert('restaurants', [
      {
        id: restaurant1Id,
        name: 'The Golden Spoon',
        description: 'Fine dining with a modern twist on classic Italian cuisine.',
        cuisine_type: 'Italian',
        address: '123 Gourmet Avenue, Foodville, FC 10001',
        phone: '+1-555-0101',
        email: 'info@goldenspoon.com',
        rating: 4.5,
        is_active: true,
        opening_hours: JSON.stringify({
          monday: { open: '11:00', close: '22:00' },
          tuesday: { open: '11:00', close: '22:00' },
          wednesday: { open: '11:00', close: '22:00' },
          thursday: { open: '11:00', close: '23:00' },
          friday: { open: '11:00', close: '23:30' },
          saturday: { open: '10:00', close: '23:30' },
          sunday: { open: '10:00', close: '21:00' },
        }),
        owner_id: ownerId,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: restaurant2Id,
        name: 'Sakura Garden',
        description: 'Authentic Japanese cuisine featuring fresh sushi and traditional ramen.',
        cuisine_type: 'Japanese',
        address: '456 Zen Boulevard, Foodville, FC 10002',
        phone: '+1-555-0102',
        email: 'hello@sakuragarden.com',
        rating: 4.8,
        is_active: true,
        opening_hours: JSON.stringify({
          monday: { open: '12:00', close: '21:30' },
          tuesday: { open: '12:00', close: '21:30' },
          wednesday: { open: '12:00', close: '21:30' },
          thursday: { open: '12:00', close: '22:00' },
          friday: { open: '12:00', close: '22:30' },
          saturday: { open: '11:30', close: '22:30' },
          sunday: { open: '11:30', close: '21:00' },
        }),
        owner_id: ownerId,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    // ─── Seed Menu Items ────────────────────────────────
    await queryInterface.bulkInsert('menu_items', [
      // Golden Spoon Menu
      {
        id: uuidv4(),
        name: 'Truffle Risotto',
        description: 'Creamy arborio rice with black truffle shavings and parmesan.',
        price: 28.99,
        category: 'Main Course',
        is_vegetarian: true,
        is_available: true,
        restaurant_id: restaurant1Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Osso Buco',
        description: 'Braised veal shanks with gremolata and saffron risotto.',
        price: 34.99,
        category: 'Main Course',
        is_vegetarian: false,
        is_available: true,
        restaurant_id: restaurant1Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Bruschetta Trio',
        description: 'Three artisanal bruschetta with tomato basil, mushroom, and olive tapenade.',
        price: 14.99,
        category: 'Appetizer',
        is_vegetarian: true,
        is_available: true,
        restaurant_id: restaurant1Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Tiramisu',
        description: 'Classic Italian dessert with espresso-soaked ladyfingers and mascarpone.',
        price: 12.99,
        category: 'Dessert',
        is_vegetarian: true,
        is_available: true,
        restaurant_id: restaurant1Id,
        created_at: new Date(),
        updated_at: new Date(),
      },

      // Sakura Garden Menu
      {
        id: uuidv4(),
        name: 'Dragon Roll',
        description: 'Shrimp tempura roll topped with avocado and unagi sauce.',
        price: 18.99,
        category: 'Sushi',
        is_vegetarian: false,
        is_available: true,
        restaurant_id: restaurant2Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Tonkotsu Ramen',
        description: 'Rich pork bone broth with chashu, soft-boiled egg, and nori.',
        price: 16.99,
        category: 'Ramen',
        is_vegetarian: false,
        is_available: true,
        restaurant_id: restaurant2Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Vegetable Tempura',
        description: 'Lightly battered seasonal vegetables served with tentsuyu dipping sauce.',
        price: 13.99,
        category: 'Appetizer',
        is_vegetarian: true,
        is_available: true,
        restaurant_id: restaurant2Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Matcha Ice Cream',
        description: 'Premium matcha green tea ice cream with mochi.',
        price: 8.99,
        category: 'Dessert',
        is_vegetarian: true,
        is_available: true,
        restaurant_id: restaurant2Id,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('menu_items', null, {});
    await queryInterface.bulkDelete('restaurants', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
