import request from 'supertest';
import { app } from '../../src/app';
import { userCache } from '../../src/controllers/userController';

describe('API Endpoints', () => {
  // Clear cache before starting to ensure predictable state
  beforeAll(async () => {
    await request(app).delete('/api/cache');
  });

  afterAll(() => {
    userCache.dispose();
  });

  describe('GET /users/:id', () => {
    test('should return user data (Cache Miss -> Hit)', async () => {
      const start = Date.now();
      const res = await request(app).get('/api/users/1');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('id', 1);
      expect(res.body).toHaveProperty('name', 'John Doe');
      
      // First request should be slow (>200ms) due to simulated DB delay
      expect(duration).toBeGreaterThanOrEqual(180); // Allowance for imprecise timers
    });

    test('should return user data from cache (Cache Hit)', async () => {
      const start = Date.now();
      const res = await request(app).get('/api/users/1');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('id', 1);
      
      // Second request should be fast (<50ms)
      expect(duration).toBeLessThan(100);
    });

    test('should return 404 for non-existent user', async () => {
      const res = await request(app).get('/api/users/999');
      expect(res.status).toBe(404);
    });
  });

  describe('POST /users', () => {
    test('should create a new user and cache it', async () => {
      const newUser = {
        name: 'Test Create',
        email: 'test@create.com'
      };

      const res = await request(app).post('/api/users').send(newUser);
      
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe(newUser.name);

      const newId = res.body.id;

      // Verify it's in cache (fast retrieval)
      const start = Date.now();
      const getRes = await request(app).get(`/api/users/${newId}`);
      const duration = Date.now() - start;

      expect(getRes.status).toBe(200);
      expect(getRes.body.name).toBe(newUser.name);
      expect(duration).toBeLessThan(50);
    });
  });

  describe('System Endpoints', () => {
    test('should return cache status', async () => {
      const res = await request(app).get('/api/cache-status');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('size');
      expect(res.body).toHaveProperty('hits');
    });

    test('should clear cache', async () => {
      const res = await request(app).delete('/api/cache');
      expect(res.status).toBe(200);

      const statusRes = await request(app).get('/api/cache-status');
      expect(statusRes.body.size).toBe(0);
    });
  });
});
