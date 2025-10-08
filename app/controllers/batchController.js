'use strict';

const { validationResult } = require('express-validator');
const Batch = require('../models/Batch');

exports.createBatch = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const batch = await Batch.create(req.body);
        return res.status(201).json(batch);
    } catch (err) {
        return next(err);
    }
};

exports.updateBatch = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { id } = req.params;
        const batch = await Batch.findByIdAndUpdate(id, req.body, { new: true });
        if (!batch) return res.status(404).json({ message: 'Batch not found' });
        return res.json(batch);
    } catch (err) {
        return next(err);
    }
};

exports.deleteBatch = async (req, res, next) => {
    try {
        const { id } = req.params;
        const batch = await Batch.findByIdAndDelete(id);
        if (!batch) return res.status(404).json({ message: 'Batch not found' });
        return res.json({ message: 'Batch deleted' });
    } catch (err) {
        return next(err);
    }
};

exports.listBatches = async (req, res, next) => {
    try {
        const { courseId } = req.query;
        const match = courseId ? { courseId: require('mongoose').Types.ObjectId.createFromHexString(courseId) } : {};
        const batches = await Batch.aggregate([
            { $match: match },
            {
                $lookup: {
                    from: 'enrollments',
                    localField: '_id',
                    foreignField: 'batchId',
                    as: 'enrollments',
                },
            },
            { $addFields: { totalStudents: { $size: '$enrollments' } } },
            { $project: { enrollments: 0 } },
        ]);
        return res.json(batches);
    } catch (err) {
        return next(err);
    }
};


