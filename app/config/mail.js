'use strict';

const nodemailer = require('nodemailer');

function createTransport() {
    if (process.env.SMTP_HOST) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: false,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
    }
    return nodemailer.createTransport({
        jsonTransport: true,
    });
}

const transporter = createTransport();

async function sendEmail({ to, subject, html }) {
    const from = process.env.MAIL_FROM || 'duttatanushree2302@gmail.com';
    await transporter.sendMail({ from, to, subject, html });
}

module.exports = { sendEmail };


