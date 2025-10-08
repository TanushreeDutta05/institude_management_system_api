'use strict';

const express = require('express');
const { body, query } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const controller = require('../controllers/attendanceController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Manage student attendance
 */

/**
 * @swagger
 * /attendance:
 *   post:
 *     summary: Mark attendance for a batch on a given date
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - batchId
 *               - date
 *               - presentStudentIds
 *               - absentStudentIds
 *             properties:
 *               batchId:
 *                 type: string
 *                 format: objectId
 *                 example: 64f22faea7d42f09ef89ab12
 *               date:
 *                 type: string
 *                 format: date
 *                 example: 2025-08-22
 *               presentStudentIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: objectId
 *               absentStudentIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: objectId
 *     responses:
 *       200:
 *         description: Attendance marked successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authRequired,
  requireRoles(['Teacher']),
  [
    body('batchId').isMongoId(),
    body('date').isISO8601(),
    body('presentStudentIds').isArray(),
    body('absentStudentIds').isArray(),
  ],
  controller.markAttendance
);

/**
 * @swagger
 * /attendance/by-student:
 *   get:
 *     summary: View attendance records for a specific student
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *       - in: query
 *         name: batchId
 *         required: false
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Attendance records for the student
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/by-student',
  authRequired,
  [query('studentId').isMongoId(), query('batchId').optional().isMongoId()],
  controller.viewAttendanceByStudent
);

/**
 * @swagger
 * /attendance/by-batch:
 *   get:
 *     summary: View attendance summary for a batch
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batchId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *     responses:
 *       200:
 *         description: Attendance summary for the batch
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/by-batch',
  authRequired,
  requireRoles(['Teacher', 'Admin']),
  [query('batchId').isMongoId()],
  controller.viewAttendanceByBatch
);

module.exports = router;
