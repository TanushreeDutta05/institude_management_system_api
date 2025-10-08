'use strict';

const express = require('express');
const { body, param, query } = require('express-validator');
const { authRequired, requireRoles } = require('../middleware/auth');
const controller = require('../controllers/examController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Exams
 *   description: Exam management APIs
 */


/**
 * @swagger
 * /exams:
 *   post:
 *     summary: Create a new exam
 *     tags: [Exams]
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
 *               - name
 *               - date
 *               - duration
 *               - totalMarks
 *             properties:
 *               batchId:
 *                 type: string
 *                 example: 64f9a2c3a5d7e4b21a7a1111
 *               name:
 *                 type: string
 *                 example: Mid Term Exam
 *               date:
 *                 type: string
 *                 format: date
 *                 example: 2025-09-15
 *               duration:
 *                 type: number
 *                 example: 120
 *               totalMarks:
 *                 type: number
 *                 example: 100
 *     responses:
 *       201:
 *         description: Exam created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Exam'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /exams/{id}:
 *   put:
 *     summary: Update exam details
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Exam ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               duration:
 *                 type: number
 *               totalMarks:
 *                 type: number
 *     responses:
 *       200:
 *         description: Exam updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Exam'
 *       404:
 *         description: Exam not found
 */

/**
 * @swagger
 * /exams/assign-marks:
 *   post:
 *     summary: Assign or update marks for a student
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - examId
 *               - studentId
 *               - marksObtained
 *             properties:
 *               examId:
 *                 type: string
 *                 example: 64f9a2c3a5d7e4b21a7a2222
 *               studentId:
 *                 type: string
 *                 example: 64f9a2c3a5d7e4b21a7a3333
 *               marksObtained:
 *                 type: number
 *                 example: 85
 *     responses:
 *       200:
 *         description: Marks assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ExamResult'
 */

/**
 * @swagger
 * /exams/results/student:
 *   get:
 *     summary: Get exam results for a student
 *     tags: [Exams]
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
 *         description: List of results for the student
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ExamResult'
 */

/**
 * @swagger
 * /exams/results/batch:
 *   get:
 *     summary: Get exam results for a batch
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: batchId
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of results for the batch
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Exam'
 */

router.post(
    '/',
    authRequired,
    requireRoles(['Admin', 'Teacher']),
    [
        body('batchId').isMongoId(),
        body('name').isString(),
        body('date').isISO8601(),
        body('duration').isNumeric(),
        body('totalMarks').isNumeric(),
    ],
    controller.createExam
);

router.put('/:id', authRequired, requireRoles(['Teacher']), [param('id').isMongoId()], controller.updateExam);

router.post(
    '/assign-marks',
    authRequired,
    requireRoles(['Teacher']),
    [body('examId').isMongoId(), body('studentId').isMongoId(), body('marksObtained').isNumeric()],
    controller.assignMarks
);

router.get('/results/student', authRequired, [query('studentId').isMongoId()], controller.getResultsByStudent);

router.get('/results/batch', authRequired, requireRoles(['Teacher', 'Admin']), [query('batchId').isMongoId()], controller.getResultsByBatch);

module.exports = router;
