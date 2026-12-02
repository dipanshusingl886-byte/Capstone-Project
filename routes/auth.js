const crypto = require("crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Otp = require("../models/Otp");
const { sendOtpEmail } = require("../utils/mailer");

const router = express.Router();
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

function formatUserResponse(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified !== false
    };
}

// POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
    try {
        const { email, purpose, name, password } = req.body;
        if (!email || !purpose || !["signup", "login"].includes(purpose)) {
            return res.status(400).json({ message: "Valid email and purpose (signup/login) are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        let recipientName = name ? name.trim() : "";

        if (purpose === "signup") {
            if (!recipientName) {
                return res.status(400).json({ message: "Full name is required for sign up." });
            }
            if (!password || password.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters." });
            }
            const existing = await User.findOne({ email: normalizedEmail });
            if (existing) {
                return res.status(409).json({ message: "An account with this email already exists." });
            }
        } else {
            if (!password) {
                return res.status(400).json({ message: "Password is required for login." });
            }
            const user = await User.findOne({ email: normalizedEmail });
            if (!user) {
                return res.status(401).json({ message: "No account found for this email." });
            }
            const validPassword = await bcrypt.compare(password, user.passwordHash);
            if (!validPassword) {
                return res.status(401).json({ message: "Incorrect password. Please try again." });
            }
            recipientName = user.name;
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + OTP_TTL_MS);

        await Otp.deleteMany({ email: normalizedEmail, purpose });
        await Otp.create({
            email: normalizedEmail,
            purpose,
            otpHash,
            attempts: 0,
            expiresAt
        });

        const mailResult = await sendOtpEmail({
            to: normalizedEmail,
            otp,
            purpose,
            name: recipientName
        });

        res.json({
            message:
                mailResult.deliveryMode === "smtp"
                    ? `Real-time OTP sent to ${normalizedEmail}.`
                    : `OTP generated and stored in MongoDB for ${normalizedEmail}.`,
            expiresInSeconds: OTP_TTL_MS / 1000,
            deliveryMode: mailResult.deliveryMode,
            ...(mailResult.deliveryMode === "dev-preview" ? { devOtp: otp } : {})
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to generate and send OTP.", error: error.message });
    }
});

// POST /api/auth/verify-otp
router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp, purpose, name, password, role } = req.body;
        if (!email || !otp || !purpose || !["signup", "login"].includes(purpose)) {
            return res.status(400).json({ message: "Email, OTP, and valid purpose are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const record = await Otp.findOne({ email: normalizedEmail, purpose }).sort({ createdAt: -1 });

        if (!record) {
            return res.status(400).json({ message: "OTP not found or already used. Please request a new OTP." });
        }

        if (record.expiresAt < new Date()) {
            await Otp.deleteOne({ _id: record._id });
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        if (record.attempts >= MAX_OTP_ATTEMPTS) {
            await Otp.deleteOne({ _id: record._id });
            return res.status(429).json({ message: "Maximum OTP attempts exceeded. Please request a new OTP." });
        }

        const isMatch = await bcrypt.compare(String(otp).trim(), record.otpHash);
        if (!isMatch) {
            record.attempts += 1;
            await record.save();
            const remaining = Math.max(0, MAX_OTP_ATTEMPTS - record.attempts);
            return res.status(400).json({
                message:
                    remaining > 0
                        ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
                        : "Invalid OTP. Maximum attempts reached; request a new OTP."
            });
        }

        await Otp.deleteOne({ _id: record._id });

        if (purpose === "signup") {
            if (!name || !password || password.length < 6) {
                return res.status(400).json({ message: "Valid name and password (6+ chars) are required." });
            }
            const existing = await User.findOne({ email: normalizedEmail });
            if (existing) {
                return res.status(409).json({ message: "An account with this email already exists." });
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                passwordHash,
                role: role || "Tenant",
                isVerified: true
            });

            return res.status(201).json({
                message: "OTP verified and account created in MongoDB.",
                user: formatUserResponse(user)
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: "User account not found." });
        }

        return res.json({
            message: "OTP verified successfully.",
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to verify OTP.", error: error.message });
    }
});

// POST /api/auth/signup (direct signup fallback)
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
            role: role || "Tenant",
            isVerified: true
        });

        res.status(201).json({
            message: "Account created successfully.",
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({ message: "Server error during signup.", error: error.message });
    }
});

// POST /api/auth/login (direct credential check)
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
            user: formatUserResponse(user)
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
