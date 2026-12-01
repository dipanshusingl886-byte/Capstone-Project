const mongoose = require("mongoose");

async function connectDB() {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rentEase";
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000
        });
        console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
        return true;
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        return false;
    }
}

module.exports = connectDB;
