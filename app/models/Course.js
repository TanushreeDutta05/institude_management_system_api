'use strict';

const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String },
        duration: { type: String },
        fees: { type: Number, required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Course', CourseSchema);


