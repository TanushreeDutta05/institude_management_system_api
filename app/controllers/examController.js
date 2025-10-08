'use strict';

const { validationResult } = require('express-validator');
const { Exam, ExamResult } = require('../models/Exam');

exports.createExam = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const exam = await Exam.create({
            batchId: req.body.batchId,
            name: req.body.name,
            date: req.body.date,
            durationMinutes: req.body.duration,
            totalMarks: req.body.totalMarks,
        });
        return res.status(201).json(exam);
    } catch (err) {
        return next(err);
    }
};

exports.assignMarks = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { examId, studentId, marksObtained } = req.body;
        const result = await ExamResult.findOneAndUpdate(
            { examId, studentId },
            { $set: { marksObtained } },
            { new: true, upsert: true }
        );
        return res.json(result);
    } catch (err) {
        return next(err);
    }
};

exports.getResultsByStudent = async (req, res, next) => {
    try {
        const { studentId } = req.query;
        const id = require('mongoose').Types.ObjectId.createFromHexString(studentId);
        const results = await ExamResult.aggregate([
            { $match: { studentId: id } },
            {
                $lookup: {
                    from: 'exams',
                    localField: 'examId',
                    foreignField: '_id',
                    as: 'exam',
                },
            },
            { $unwind: '$exam' },
        ]);
        return res.json(results);
    } catch (err) {
        return next(err);
    }
};

exports.getResultsByBatch = async (req, res, next) => {
    try {
        const { batchId } = req.query;
        const id = require('mongoose').Types.ObjectId.createFromHexString(batchId);
        const results = await Exam.aggregate([
            { $match: { batchId: id } },
            {
                $lookup: {
                    from: 'examresults',
                    localField: '_id',
                    foreignField: 'examId',
                    as: 'results',
                },
            },
        ]);
        return res.json(results);
    } catch (err) {
        return next(err);
    }
};

exports.updateExam = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { id } = req.params;
        const exam = await Exam.findByIdAndUpdate(
            id,
            {
                $set: {
                    name: req.body.name,
                    date: req.body.date,
                    durationMinutes: req.body.duration,
                    totalMarks: req.body.totalMarks,
                },
            },
            { new: true }
        );
        if (!exam) return res.status(404).json({ message: 'Exam not found' });
        return res.json(exam);
    } catch (err) {
        return next(err);
    }
};


