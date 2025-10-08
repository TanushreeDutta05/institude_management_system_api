'use strict';

const mongoose = require('mongoose');

async function connectMongo() {
    const mongoUri = process.env.MONGO_URI;
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri, {
        autoIndex: true,
    });
    console.log('MongoDB connected')
}

module.exports = { connectMongo };


