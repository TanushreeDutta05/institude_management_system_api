'use strict';

const express = require('express');
const { body, query } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile and management
 */

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get logged-in user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 role:
 *                   type: string
 *                   enum: [Student, Teacher, Admin]
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get('/me', authRequired, userController.getProfile);

/**
 * @swagger
 * /users/me:
 *   put:
 *     summary: Update logged-in user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               profilePictureUrl:
 *                 type: string
 *                 example: https://example.com/avatar.jpg
 *               contact:
 *                 type: object
 *                 example: { phone: "+1234567890", address: "123 Main St" }
 *     responses:
 *       200:
 *         description: Updated user profile
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/me',
  authRequired,
  [
    body('name').optional().isString(),
    body('profilePictureUrl').optional().isString(),
    body('contact').optional().isObject(),
  ],
  userController.updateProfile
);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List users by role (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [Student, Teacher]
 *         description: Filter users by role
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   role:
 *                     type: string
 *                     enum: [Student, Teacher, Admin]
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 */
router.get(
  '/',
  authRequired,
  requireRoles(['Admin']),
  [query('role').optional().isIn(['Student', 'Teacher'])],
  userController.listUsersByRole
);

module.exports = router;
