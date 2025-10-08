'use strict';

const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema(
    {
        name: { type: String, enum: ['User', 'Admin', 'Teacher', 'Student'], required: true, unique: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Role', RoleSchema);


