require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const { seedDatabaseIfEmpty } = require("./seed");
const authRoutes = require("./routes/auth");
const propertyRoutes = require("./routes/properties");
const visitRoutes = require("./routes/visits");

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

// Serve static frontend files (HTML, CSS, JS) while keeping "/" mapped to login.html
app.use(express.static(path.join(__dirname), { index: false }));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

// Health check
app.get("/api/health", (req, res) => {
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    res.json({
        status: "ok",
        database: states[mongoose.connection.readyState] || "unknown"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/visits", visitRoutes);

async function startServer() {
    const dbConnected = await connectDB();
    if (dbConnected) {
        try {
            await seedDatabaseIfEmpty();
        } catch (err) {
            console.error("Database auto-seed warning:", err.message);
        }
    } else {
        console.warn("Running server without active MongoDB connection (frontend fallback remains active).");
    }

    app.listen(PORT, () => {
        console.log(`RentEase server running at http://localhost:${PORT}`);
    });
}

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
