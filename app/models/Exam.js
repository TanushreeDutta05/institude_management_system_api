'use strict';

const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema(
    {
        batchId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        name: { type: String, required: true },
        date: { type: Date, required: true },
        durationMinutes: { type: Number, required: true },
        totalMarks: { type: Number, required: true },
    },
    { timestamps: true }
);

const ExamResultSchema = new mongoose.Schema(
    {
        examId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        studentId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        marksObtained: { type: Number, required: true },
    },
    { timestamps: true }
);

ExamResultSchema.index({ examId: 1, studentId: 1 }, { unique: true });

module.exports = {
    Exam: mongoose.model('Exam', ExamSchema),
    ExamResult: mongoose.model('ExamResult', ExamResultSchema),
};


