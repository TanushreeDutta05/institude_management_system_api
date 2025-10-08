'use strict';

const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const { Exam, ExamResult } = require('../models/Exam');
const { sendEmail } = require('../config/mail');

exports.coursesWithTotalEnrollments = async (_req, res, next) => {
    try {
        const data = await Course.aggregate([
            {
                $lookup: {
                    from: 'enrollments',
                    localField: '_id',
                    foreignField: 'courseId',
                    as: 'enrollments',
                },
            },
            { $addFields: { totalEnrollments: { $size: '$enrollments' } } },
            { $project: { enrollments: 0 } },
        ]);
        return res.json(data);
    } catch (err) {
        return next(err);
    }
};

exports.batchPerformance = async (req, res, next) => {
    try {
        const batchId = require('mongoose').Types.ObjectId.createFromHexString(req.query.batchId);
        const attendanceAgg = await Attendance.aggregate([
            { $match: { batchId } },
            {
                $project: {
                    presentCount: { $size: { $ifNull: ['$presentStudentIds', []] } },
                    total: {
                        $add: [
                            { $size: { $ifNull: ['$presentStudentIds', []] } },
                            { $size: { $ifNull: ['$absentStudentIds', []] } },
                        ],
                    },
                },
            },
            {
                $group: {
                    _id: null,
                    presentSum: { $sum: '$presentCount' },
                    totalSum: { $sum: '$total' },
                },
            },
        ]);
        const attendancePercentage = attendanceAgg.length && attendanceAgg[0].totalSum
            ? Math.round((attendanceAgg[0].presentSum / attendanceAgg[0].totalSum) * 100)
            : 0;

        const examAgg = await Exam.aggregate([
            { $match: { batchId } },
            {
                $lookup: {
                    from: 'examresults',
                    localField: '_id',
                    foreignField: 'examId',
                    as: 'results',
                },
            },
            { $unwind: '$results' },
            {
                $group: {
                    _id: null,
                    avgMarks: { $avg: '$results.marksObtained' },
                },
            },
        ]);

        return res.json({ attendancePercentage, averageExamPerformance: examAgg[0]?.avgMarks || 0 });
    } catch (err) {
        return next(err);
    }
};

exports.studentPerformance = async (req, res, next) => {
    try {
        const studentId = require('mongoose').Types.ObjectId.createFromHexString(req.query.studentId);
        const attendanceAgg = await Attendance.aggregate([
            {
                $project: {
                    present: { $in: [studentId, '$presentStudentIds'] },
                    total: {
                        $add: [
                            { $size: { $ifNull: ['$presentStudentIds', []] } },
                            { $size: { $ifNull: ['$absentStudentIds', []] } },
                        ],
                    },
                },
            },
            {
                $group: {
                    _id: null,
                    presentCount: { $sum: { $cond: ['$present', 1, 0] } },
                    classCount: { $sum: '$total' },
                },
            },
        ]);

        const resultsAgg = await ExamResult.aggregate([
            { $match: { studentId } },
            {
                $group: {
                    _id: null,
                    avgMarks: { $avg: '$marksObtained' },
                },
            },
        ]);

        const attendancePercentage = attendanceAgg.length && attendanceAgg[0].classCount
            ? Math.round((attendanceAgg[0].presentCount / attendanceAgg[0].classCount) * 100)
            : 0;
        const averageMarks = resultsAgg[0]?.avgMarks || 0;
        return res.json({ attendancePercentage, averageMarks });
    } catch (err) {
        return next(err);
    }
};

exports.emailStudentReport = async (req, res, next) => {
    try {
        const studentId = require('mongoose').Types.ObjectId.createFromHexString(req.body.studentId);
        const email = req.body.email;
        const [perf] = await Promise.all([
            (async () => {
                const attendanceAgg = await Attendance.aggregate([
                    {
                        $project: {
                            present: { $in: [studentId, '$presentStudentIds'] },
                            total: {
                                $add: [
                                    { $size: { $ifNull: ['$presentStudentIds', []] } },
                                    { $size: { $ifNull: ['$absentStudentIds', []] } },
                                ],
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            presentCount: { $sum: { $cond: ['$present', 1, 0] } },
                            classCount: { $sum: '$total' },
                        },
                    },
                ]);
                const attendancePercentage = attendanceAgg.length && attendanceAgg[0].classCount
                    ? Math.round((attendanceAgg[0].presentCount / attendanceAgg[0].classCount) * 100)
                    : 0;
                const resultsAgg = await ExamResult.aggregate([
                    { $match: { studentId } },
                    {
                        $group: {
                            _id: null,
                            avgMarks: { $avg: '$marksObtained' },
                        },
                    },
                ]);
                const averageMarks = resultsAgg[0]?.avgMarks || 0;
                return { attendancePercentage, averageMarks };
            })(),
        ]);

        const html = `
            <h3>Student Performance Report</h3>
            <table border="1" cellpadding="6" cellspacing="0">
                <tr><th>Attendance %</th><td>${perf.attendancePercentage}</td></tr>
                <tr><th>Average Marks</th><td>${perf.averageMarks}</td></tr>
            </table>
        `;
        await sendEmail({ to: email, subject: 'Student Performance Report', html });
        return res.json({ message: 'Report sent' });
    } catch (err) {
        return next(err);
    }
};


