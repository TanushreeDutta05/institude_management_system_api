'use strict';

const express = require('express');
const { query, body } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const controller = require('../controllers/reportController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Analytics and performance reports
 */

/**
 * @swagger
 * /reports/courses-enrollments:
 *   get:
 *     summary: Get courses with total enrollments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of courses with enrollment counts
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
 *                   totalEnrollments:
 *                     type: number
 */

/**
 * @swagger
 * /reports/batch-performance:
 *   get:
 *     summary: Get performance metrics for a batch
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: batchId
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Batch ID
 *     responses:
 *       200:
 *         description: Attendance percentage and average exam performance for batch
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 attendancePercentage:
 *                   type: number
 *                   example: 85
 *                 averageExamPerformance:
 *                   type: number
 *                   example: 72
 */

/**
 * @swagger
 * /reports/student-performance:
 *   get:
 *     summary: Get performance metrics for a student
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: studentId
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attendance percentage and average marks of the student
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 attendancePercentage:
 *                   type: number
 *                   example: 90
 *                 averageMarks:
 *                   type: number
 *                   example: 78
 */

/**
 * @swagger
 * /reports/student-performance/email:
 *   post:
 *     summary: Email performance report to a student
 *     tags: [Reports]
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
 *               - email
 *             properties:
 *               studentId:
 *                 type: string
 *                 example: 64f9a2c3a5d7e4b21a7a4444
 *               email:
 *                 type: string
 *                 example: student@example.com
 *     responses:
 *       200:
 *         description: Report sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Report sent
 */

router.get('/courses-enrollments', authRequired, requireRoles(['Admin']), controller.coursesWithTotalEnrollments);

router.get(
  '/batch-performance',
  authRequired,
  requireRoles(['Admin', 'Teacher']),
  [query('batchId').isMongoId()],
  controller.batchPerformance
);

router.get(
  '/student-performance',
  authRequired,
  [query('studentId').isMongoId()],
  controller.studentPerformance
);

router.post(
  '/student-performance/email',
  authRequired,
  requireRoles(['Admin', 'Teacher']),
  [body('studentId').isMongoId(), body('email').isEmail()],
  controller.emailStudentReport
);

module.exports = router;
