'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { sendEmail } = require('../config/mail');

function signJwt(user) {
    const payload = { id: user._id, role: user.role, email: user.email, name: user.name };
    return jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
}

exports.signup = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { name, email, password, role } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(409).json({ message: 'Email already registered' });

        const passwordHash = await bcrypt.hash(password, 10);
        const token = crypto.randomBytes(24).toString('hex');
        const user = await User.create({
            name,
            email,
            passwordHash,
            role: role || 'Student',
            emailVerificationToken: token,
            emailVerificationExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        });

        const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
        await sendEmail({
            to: email,
            subject: 'Verify your email',
            html: `<p>Hello ${name},</p><p>Please verify your email by clicking the link below:</p><p><a href="${verifyUrl}">Verify Email</a></p>`,
        });

        return res.status(201).json({ message: 'Signup successful. Check your email to verify.' });
    } catch (err) {
        return next(err);
    }
};

exports.verifyEmail = async (req, res, next) => {
    try {
        const { token } = req.query;
        const user = await User.findOne({ emailVerificationToken: token, emailVerificationExpiresAt: { $gt: new Date() } });
        if (!user) return res.status(400).json({ message: 'Invalid or expired token' });
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpiresAt = undefined;
        await user.save();
        return res.json({ message: 'Email verified successfully' });
    } catch (err) {
        return next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
        if (!user.isEmailVerified) return res.status(403).json({ message: 'Email not verified' });
        const token = signJwt(user);
        return res.json({ token });
    } catch (err) {
        return next(err);
    }
};


