'use strict';

const { validationResult } = require('express-validator');
const Enrollment = require('../models/Enrollment');

exports.enrollStudent = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { studentId, courseId, batchId } = req.body;
        const enrollment = await Enrollment.create({ studentId, courseId, batchId });
        return res.status(201).json(enrollment);
    } catch (err) {
        if (err && err.code === 11000) return res.status(409).json({ message: 'Already enrolled' });
        return next(err);
    }
};


