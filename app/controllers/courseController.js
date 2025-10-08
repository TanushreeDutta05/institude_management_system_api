'use strict';

const { validationResult } = require('express-validator');
const Course = require('../models/Course');

exports.createCourse = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const course = await Course.create(req.body);
        return res.status(201).json(course);
    } catch (err) {
        return next(err);
    }
};

exports.updateCourse = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { id } = req.params;
        const course = await Course.findByIdAndUpdate(id, req.body, { new: true });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        return res.json(course);
    } catch (err) {
        return next(err);
    }
};

exports.deleteCourse = async (req, res, next) => {
    try {
        const { id } = req.params;
        const course = await Course.findByIdAndDelete(id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        return res.json({ message: 'Course deleted' });
    } catch (err) {
        return next(err);
    }
};

exports.listCourses = async (_req, res, next) => {
    try {
        const courses = await Course.aggregate([
            {
                $lookup: {
                    from: 'batches',
                    localField: '_id',
                    foreignField: 'courseId',
                    as: 'batches',
                },
            },
            { $addFields: { totalBatches: { $size: '$batches' } } },
            {
                $lookup: {
                    from: 'enrollments',
                    localField: '_id',
                    foreignField: 'courseId',
                    as: 'enrollments',
                },
            },
            { $addFields: { totalEnrolledStudents: { $size: '$enrollments' } } },
            { $project: { batches: 0, enrollments: 0 } },
        ]);
        return res.json(courses);
    } catch (err) {
        return next(err);
    }
};


