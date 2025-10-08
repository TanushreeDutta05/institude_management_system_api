'use strict';

const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema(
    {
        studentId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        courseId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        batchId: { type: mongoose.Schema.Types.ObjectId, index: true },
        enrolledAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

EnrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', EnrollmentSchema);


