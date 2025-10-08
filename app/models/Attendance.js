'use strict';

const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
    {
        batchId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        date: { type: Date, required: true },
        presentStudentIds: [{ type: mongoose.Schema.Types.ObjectId }],
        absentStudentIds: [{ type: mongoose.Schema.Types.ObjectId }],
    },
    { timestamps: true }
);

AttendanceSchema.index({ batchId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);


