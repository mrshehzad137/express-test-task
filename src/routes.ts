import { Router } from 'express';
import { getUser, createUser, clearCache, getCacheStatus } from './controllers/userController';
import { rateLimiter } from './utils/rateLimiter';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: User management
 *   - name: System
 *     description: System monitoring and management
 */

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Retrieve user data by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/users/:id', rateLimiter, getUser);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid input
 */
router.post('/users', rateLimiter, createUser);

/**
 * @swagger
 * /cache:
 *   delete:
 *     summary: Clear the entire cache
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Cache cleared
 */
router.delete('/cache', clearCache);

/**
 * @swagger
 * /cache-status:
 *   get:
 *     summary: Get current cache statistics
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Cache stats
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CacheStats'
 */
router.get('/cache-status', getCacheStatus);

export default router;
