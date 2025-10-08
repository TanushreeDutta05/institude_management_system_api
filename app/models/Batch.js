'use strict';

const mongoose = require('mongoose');

const BatchSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        courseId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        teacherId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Batch', BatchSchema);


