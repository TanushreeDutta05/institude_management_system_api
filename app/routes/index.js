'use strict';

const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

router.use('/auth', require('./auth'));
router.use('/users', require('./user'));
router.use('/courses', require('./course'));
router.use('/batches', require('./batch'));
router.use('/enrollments', require('./enrollment'));
router.use('/attendance', require('./attendance'));
router.use('/exams', require('./exam'));
router.use('/reports', require('./report'));

module.exports = router;


