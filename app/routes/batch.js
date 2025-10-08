'use strict';

const express = require('express');
const { body, param, query } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const batchController = require('../controllers/batchController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Batches
 *   description: Manage course batches
 */

/**
 * @swagger
 * /batches:
 *   post:
 *     summary: Create a new batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - courseId
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Batch A"
 *               courseId:
 *                 type: string
 *                 example: 64f1e2b79a8a4f5e2a4d8a12
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: 2025-09-01
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: 2026-01-31
 *     responses:
 *       201:
 *         description: Batch created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authRequired,
  requireRoles(['Admin', 'Teacher']),
  [
    body('name').isString().notEmpty(),
    body('courseId').isMongoId(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
  ],
  batchController.createBatch
);

/**
 * @swagger
 * /batches/{id}:
 *   put:
 *     summary: Update a batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Batch ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Batch updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Batch not found
 */
router.put(
  '/:id',
  authRequired,
  requireRoles(['Admin', 'Teacher']),
  [param('id').isMongoId()],
  batchController.updateBatch
);

/**
 * @swagger
 * /batches/{id}:
 *   delete:
 *     summary: Delete a batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Batch ID
 *     responses:
 *       200:
 *         description: Batch deleted
 *       404:
 *         description: Batch not found
 */
router.delete(
  '/:id',
  authRequired,
  requireRoles(['Admin']),
  [param('id').isMongoId()],
  batchController.deleteBatch
);

/**
 * @swagger
 * /batches:
 *   get:
 *     summary: List batches (optionally filtered by courseId)
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: courseId
 *         schema:
 *           type: string
 *         description: Filter batches by course ID
 *     responses:
 *       200:
 *         description: List of batches with total student count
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
 *                   courseId:
 *                     type: string
 *                   startDate:
 *                     type: string
 *                     format: date
 *                   endDate:
 *                     type: string
 *                     format: date
 *                   totalStudents:
 *                     type: integer
 */
router.get(
  '/',
  authRequired,
  requireRoles(['Admin', 'Teacher']),
  [query('courseId').optional().isMongoId()],
  batchController.listBatches
);

module.exports = router;
