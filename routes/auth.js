const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required." });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            role: role || "Tenant"
        });

        res.status(201).json({
            message: "Account created successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error during signup.", error: error.message });
    }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({ message: "No account found for this email." });
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ message: "Incorrect password. Please try again." });
        }

        res.json({
            message: "Login verified.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error during login.", error: error.message });
    }
});

// GET /api/auth/profile?email=...
router.get("/profile", async (req, res) => {
    try {
        const email = (req.query.email || "").trim().toLowerCase();
        if (!email) {
            return res.status(400).json({ message: "Email query parameter is required." });
        }

        const user = await User.findOne({ email }).select("-passwordHash").lean();
        if (!user) {
            return res.status(404).json({ message: "Profile not found." });
        }

        res.json({
            profile: {
                fullName: user.name,
                email: user.email,
                phone: user.phone || "",
                role: user.role || "Tenant",
                pref: user.pref || "Single Private Room",
                budget: user.budget || "₹8,000 - ₹12,000",
                city: user.city || "",
                bio: user.bio || "",
                avatar: user.avatar || ""
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to load profile.", error: error.message });
    }
});

// PUT /api/auth/profile
router.put("/profile", async (req, res) => {
    try {
        const { fullName, email, phone, role, pref, budget, city, bio, avatar } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required to update profile." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const updated = await User.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $set: {
                    ...(fullName ? { name: fullName.trim() } : {}),
                    phone: phone || "",
                    role: role || "Tenant",
                    pref: pref || "Single Private Room",
                    budget: budget || "₹8,000 - ₹12,000",
                    city: city || "",
                    bio: bio || "",
                    avatar: avatar || ""
                }
            },
            { new: true }
        ).select("-passwordHash");

        if (!updated) {
            return res.status(404).json({ message: "User account not found." });
        }

        res.json({
            message: "Profile updated in MongoDB.",
            profile: {
                fullName: updated.name,
                email: updated.email,
                phone: updated.phone,
                role: updated.role,
                pref: updated.pref,
                budget: updated.budget,
                city: updated.city,
                bio: updated.bio,
                avatar: updated.avatar
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update profile.", error: error.message });
    }
});

module.exports = router;
