const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema(
    {
        propertyId: {
            type: String,
            required: true
        },
        propertyTitle: {
            type: String,
            required: true,
            trim: true
        },
        visitorName: {
            type: String,
            default: "Tenant",
            trim: true
        },
        visitorContact: {
            type: String,
            default: "",
            trim: true
        },
        visitDate: {
            type: String,
            required: true
        },
        timeSlot: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ["Scheduled", "Completed", "Cancelled"],
            default: "Scheduled"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Visit", visitSchema);
