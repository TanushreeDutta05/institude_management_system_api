'use strict';

const { validationResult } = require('express-validator');
const User = require('../models/User');

exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-passwordHash -emailVerificationToken -emailVerificationExpiresAt');
        if (!user) return res.status(404).json({ message: 'User not found' });
        return res.json(user);
    } catch (err) {
        return next(err);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { name, contact, profilePictureUrl } = req.body;
        const update = {};
        if (name) update.name = name;
        if (profilePictureUrl) update.profilePictureUrl = profilePictureUrl;
        if (contact) update.contact = contact;
        const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('-passwordHash -emailVerificationToken -emailVerificationExpiresAt');
        return res.json(user);
    } catch (err) {
        return next(err);
    }
};

exports.listUsersByRole = async (req, res, next) => {
    try {
        const role = req.query.role;
        const match = role ? { role } : {};
        const users = await User.aggregate([
            { $match: match },
            { $project: { passwordHash: 0, emailVerificationToken: 0, emailVerificationExpiresAt: 0 } },
        ]);
        return res.json(users);
    } catch (err) {
        return next(err);
    }
};


