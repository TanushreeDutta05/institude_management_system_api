'use strict';

const express = require('express');
const { body } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const controller = require('../controllers/enrollmentController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: API for student course enrollments
 */

/**
 * @swagger
 * /enrollments:
 *   post:
 *     summary: Enroll a student in a course batch
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - courseId
 *             properties:
 *               studentId:
 *                 type: string
 *                 description: MongoDB ObjectId of the student
 *                 example: 64f9a2c3a5d7e4b21a7a1234
 *               courseId:
 *                 type: string
 *                 description: MongoDB ObjectId of the course
 *                 example: 64f9a2c3a5d7e4b21a7a5678
 *               batchId:
 *                 type: string
 *                 description: (Optional) MongoDB ObjectId of the batch
 *                 example: 64f9a2c3a5d7e4b21a7a9876
 *     responses:
 *       201:
 *         description: Student enrolled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Enrollment'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin role required)
 *       409:
 *         description: Student already enrolled
 */

router.post(
    '/',
    authRequired,
    requireRoles(['Admin']),
    [
        body('studentId').isMongoId(),
        body('courseId').isMongoId(),
        body('batchId').optional().isMongoId(),
    ],
    controller.enrollStudent
);

module.exports = router;
