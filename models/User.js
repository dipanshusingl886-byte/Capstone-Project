const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true
        },
        role: {
            type: String,
            default: "Tenant"
        },
        isVerified: {
            type: Boolean,
            default: true
        },
        phone: {
            type: String,
            default: ""
        },
        city: {
            type: String,
            default: ""
        },
        pref: {
            type: String,
            default: "Single Private Room"
        },
        budget: {
            type: String,
            default: "₹8,000 - ₹12,000"
        },
        bio: {
            type: String,
            default: ""
        },
        avatar: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
