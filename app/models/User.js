'use strict';

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ['Student', 'Teacher', 'Admin'], default: 'Student', index: true },
        isEmailVerified: { type: Boolean, default: false },
        emailVerificationToken: { type: String },
        emailVerificationExpiresAt: { type: Date },
        profilePictureUrl: { type: String },
        contact: {
            phone: { type: String },
            address: { type: String },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);


