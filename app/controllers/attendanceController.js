'use strict';

const { validationResult } = require('express-validator');
const Attendance = require('../models/Attendance');

exports.markAttendance = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { batchId, date, presentStudentIds, absentStudentIds } = req.body;
        const doc = await Attendance.findOneAndUpdate(
            { batchId, date: new Date(date) },
            { $set: { presentStudentIds, absentStudentIds } },
            { new: true, upsert: true }
        );
        return res.json(doc);
    } catch (err) {
        return next(err);
    }
};

exports.viewAttendanceByStudent = async (req, res, next) => {
    try {
        const { studentId, courseId, batchId } = req.query;
        const match = {};
        if (batchId) match.batchId = require('mongoose').Types.ObjectId.createFromHexString(batchId);
        const pipeline = [
            { $match: match },
            {
                $project: {
                    date: 1,
                    isPresent: { $in: [require('mongoose').Types.ObjectId.createFromHexString(studentId), '$presentStudentIds'] },
                },
            },
        ];
        const records = await Attendance.aggregate(pipeline);
        return res.json(records);
    } catch (err) {
        return next(err);
    }
};

exports.viewAttendanceByBatch = async (req, res, next) => {
    try {
        const { batchId } = req.query;
        const id = require('mongoose').Types.ObjectId.createFromHexString(batchId);
        const records = await Attendance.aggregate([
            { $match: { batchId: id } },
            {
                $project: {
                    date: 1,
                    presentCount: { $size: { $ifNull: ['$presentStudentIds', []] } },
                    absentCount: { $size: { $ifNull: ['$absentStudentIds', []] } },
                },
            },
        ]);
        return res.json(records);
    } catch (err) {
        return next(err);
    }
};


