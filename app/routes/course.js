'use strict';

const express = require('express');
const { body, param } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const controller = require('../controllers/courseController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Manage courses
 */

/**
 * @swagger
 * /courses:
 *   post:
 *     summary: Create a new course
 *     tags: [Courses]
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
 *               - fees
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Full Stack Development"
 *               description:
 *                 type: string
 *                 example: "Learn MERN stack with hands-on projects"
 *               duration:
 *                 type: string
 *                 example: "6 months"
 *               fees:
 *                 type: number
 *                 example: 1500
 *     responses:
 *       201:
 *         description: Course created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authRequired,
  requireRoles(['Admin']),
  [
    body('name').isString(),
    body('description').optional().isString(),
    body('duration').optional().isString(),
    body('fees').isNumeric(),
  ],
  controller.createCourse
);

/**
 * @swagger
 * /courses/{id}:
 *   put:
 *     summary: Update an existing course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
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
 *               duration:
 *                 type: string
 *               fees:
 *                 type: number
 *     responses:
 *       200:
 *         description: Course updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Course not found
 */
router.put('/:id', authRequired, requireRoles(['Admin']), [param('id').isMongoId()], controller.updateCourse);

/**
 * @swagger
 * /courses/{id}:
 *   delete:
 *     summary: Delete a course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Course ID
 *     responses:
 *       200:
 *         description: Course deleted successfully
 *       404:
 *         description: Course not found
 */
router.delete('/:id', authRequired, requireRoles(['Admin']), [param('id').isMongoId()], controller.deleteCourse);

/**
 * @swagger
 * /courses:
 *   get:
 *     summary: List all courses with batch & enrollment stats
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: List of courses with total batches and enrolled students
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
 *                   description:
 *                     type: string
 *                   duration:
 *                     type: string
 *                   fees:
 *                     type: number
 *                   totalBatches:
 *                     type: integer
 *                   totalEnrolledStudents:
 *                     type: integer
 */
router.get('/', controller.listCourses);

module.exports = router;
