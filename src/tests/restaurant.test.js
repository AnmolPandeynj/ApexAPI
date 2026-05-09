const request = require('supertest');
const app = require('../app');
const { sequelize, User, Restaurant, MenuItem } = require('../models');

// ─── Setup & Teardown ───────────────────────────────
beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await MenuItem.destroy({ where: {}, force: true });
  await Restaurant.destroy({ where: {}, force: true });
  await User.destroy({ where: {}, force: true });
});

// ─── Helpers ────────────────────────────────────────
const ownerData = {
  name: 'Restaurant Owner',
  email: 'owner@test.com',
  password: 'password123',
  role: 'owner',
};

const userData = {
  name: 'Regular User',
  email: 'user@test.com',
  password: 'password123',
  role: 'user',
};

const restaurantData = {
  name: 'Test Restaurant',
  description: 'A great test restaurant',
  cuisine_type: 'Italian',
  address: '123 Test Street',
  phone: '+1-555-0100',
};

const menuItemData = {
  name: 'Test Pizza',
  description: 'Delicious test pizza',
  price: 15.99,
  category: 'Main Course',
  is_vegetarian: true,
  is_available: true,
};

const getAuthToken = async (data = ownerData) => {
  const res = await request(app).post('/api/v1/auth/register').send(data);
  return res.body.data.tokens.accessToken;
};

const createRestaurant = async (token, data = restaurantData) => {
  const res = await request(app)
    .post('/api/v1/restaurants')
    .set('Authorization', `Bearer ${token}`)
    .send(data);
  return res.body.data.restaurant;
};

// ═════════════════════════════════════════════════════
// RESTAURANT CRUD TESTS
// ═════════════════════════════════════════════════════

describe('Restaurant Endpoints', () => {
  describe('POST /api/v1/restaurants', () => {
    it('should create a restaurant (owner)', async () => {
      const token = await getAuthToken();

      const res = await request(app)
        .post('/api/v1/restaurants')
        .set('Authorization', `Bearer ${token}`)
        .send(restaurantData)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.restaurant.name).toBe(restaurantData.name);
      expect(res.body.data.restaurant.cuisine_type).toBe(restaurantData.cuisine_type);
    });

    it('should reject creation by regular user', async () => {
      const token = await getAuthToken(userData);

      await request(app)
        .post('/api/v1/restaurants')
        .set('Authorization', `Bearer ${token}`)
        .send(restaurantData)
        .expect(403);
    });

    it('should reject invalid data', async () => {
      const token = await getAuthToken();

      await request(app)
        .post('/api/v1/restaurants')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'X' }) // Missing required fields
        .expect(400);
    });

    it('should reject unauthenticated request', async () => {
      await request(app)
        .post('/api/v1/restaurants')
        .send(restaurantData)
        .expect(401);
    });
  });

  describe('GET /api/v1/restaurants', () => {
    it('should list restaurants (public)', async () => {
      const token = await getAuthToken();
      await createRestaurant(token);

      const res = await request(app)
        .get('/api/v1/restaurants')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThan(0);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter by cuisine type', async () => {
      const token = await getAuthToken();
      await createRestaurant(token);

      const res = await request(app)
        .get('/api/v1/restaurants?cuisine_type=Italian')
        .expect(200);

      expect(res.body.data.items.every((r) => r.cuisine_type.includes('Italian'))).toBe(true);
    });

    it('should search by name', async () => {
      const token = await getAuthToken();
      await createRestaurant(token);

      const res = await request(app)
        .get('/api/v1/restaurants?search=Test')
        .expect(200);

      expect(res.body.data.items.length).toBeGreaterThan(0);
    });

    it('should paginate results', async () => {
      const token = await getAuthToken();
      await createRestaurant(token);
      await createRestaurant(token, { ...restaurantData, name: 'Second Restaurant' });

      const res = await request(app)
        .get('/api/v1/restaurants?page=1&limit=1')
        .expect(200);

      expect(res.body.data.items.length).toBe(1);
      expect(res.body.data.pagination.totalItems).toBe(2);
      expect(res.body.data.pagination.hasNextPage).toBe(true);
    });
  });

  describe('GET /api/v1/restaurants/:id', () => {
    it('should get a single restaurant with menu', async () => {
      const token = await getAuthToken();
      const restaurant = await createRestaurant(token);

      const res = await request(app)
        .get(`/api/v1/restaurants/${restaurant.id}`)
        .expect(200);

      expect(res.body.data.restaurant.id).toBe(restaurant.id);
      expect(res.body.data.restaurant).toHaveProperty('menuItems');
      expect(res.body.data.restaurant).toHaveProperty('owner');
    });

    it('should return 404 for non-existent restaurant', async () => {
      await request(app)
        .get('/api/v1/restaurants/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });

  describe('PUT /api/v1/restaurants/:id', () => {
    it('should update own restaurant', async () => {
      const token = await getAuthToken();
      const restaurant = await createRestaurant(token);

      const res = await request(app)
        .put(`/api/v1/restaurants/${restaurant.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name' })
        .expect(200);

      expect(res.body.data.restaurant.name).toBe('Updated Name');
    });

    it('should reject update by non-owner', async () => {
      const ownerToken = await getAuthToken();
      const restaurant = await createRestaurant(ownerToken);

      // Register another owner
      const otherToken = await getAuthToken({
        ...ownerData,
        email: 'other@test.com',
        name: 'Other Owner',
      });

      await request(app)
        .put(`/api/v1/restaurants/${restaurant.id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ name: 'Hijacked Name' })
        .expect(403);
    });
  });

  describe('DELETE /api/v1/restaurants/:id', () => {
    it('should delete own restaurant', async () => {
      const token = await getAuthToken();
      const restaurant = await createRestaurant(token);

      await request(app)
        .delete(`/api/v1/restaurants/${restaurant.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      // Verify it's gone
      await request(app)
        .get(`/api/v1/restaurants/${restaurant.id}`)
        .expect(404);
    });
  });
});

// ═════════════════════════════════════════════════════
// MENU ITEM CRUD TESTS
// ═════════════════════════════════════════════════════

describe('Menu Item Endpoints', () => {
  let ownerToken;
  let restaurant;

  beforeEach(async () => {
    ownerToken = await getAuthToken();
    restaurant = await createRestaurant(ownerToken);
  });

  describe('POST /api/v1/restaurants/:restaurantId/menu', () => {
    it('should create a menu item', async () => {
      const res = await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(menuItemData)
        .expect(201);

      expect(res.body.data.menuItem.name).toBe(menuItemData.name);
      expect(parseFloat(res.body.data.menuItem.price)).toBe(menuItemData.price);
    });

    it('should reject creation by non-owner', async () => {
      const userToken = await getAuthToken(userData);

      await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(menuItemData)
        .expect(403);
    });
  });

  describe('GET /api/v1/restaurants/:restaurantId/menu', () => {
    it('should list menu items (public)', async () => {
      await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(menuItemData);

      const res = await request(app)
        .get(`/api/v1/restaurants/${restaurant.id}/menu`)
        .expect(200);

      expect(res.body.data.items.length).toBeGreaterThan(0);
    });

    it('should filter vegetarian items', async () => {
      await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(menuItemData);

      const res = await request(app)
        .get(`/api/v1/restaurants/${restaurant.id}/menu?is_vegetarian=true`)
        .expect(200);

      expect(res.body.data.items.every((item) => item.is_vegetarian)).toBe(true);
    });
  });

  describe('PUT /api/v1/restaurants/:restaurantId/menu/:id', () => {
    it('should update a menu item', async () => {
      const createRes = await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(menuItemData);

      const menuItemId = createRes.body.data.menuItem.id;

      const res = await request(app)
        .put(`/api/v1/restaurants/${restaurant.id}/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ price: 19.99 })
        .expect(200);

      expect(parseFloat(res.body.data.menuItem.price)).toBe(19.99);
    });
  });

  describe('DELETE /api/v1/restaurants/:restaurantId/menu/:id', () => {
    it('should delete a menu item', async () => {
      const createRes = await request(app)
        .post(`/api/v1/restaurants/${restaurant.id}/menu`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(menuItemData);

      const menuItemId = createRes.body.data.menuItem.id;

      await request(app)
        .delete(`/api/v1/restaurants/${restaurant.id}/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200);

      // Verify it's gone
      await request(app)
        .get(`/api/v1/restaurants/${restaurant.id}/menu/${menuItemId}`)
        .expect(404);
    });
  });
});

// ═════════════════════════════════════════════════════
// SYSTEM TESTS
// ═════════════════════════════════════════════════════

describe('System Endpoints', () => {
  it('GET /api/v1/health should return healthy', async () => {
    const res = await request(app).get('/api/v1/health').expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('uptime');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('should return 404 for unknown routes', async () => {
    await request(app).get('/api/v1/nonexistent').expect(404);
  });
});
