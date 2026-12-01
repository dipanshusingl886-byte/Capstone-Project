const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
    {
        id: {
            type: Number,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            enum: ["rooms", "cars", "bikes"],
            default: "rooms"
        },
        type: {
            type: String,
            required: true,
            trim: true
        },
        location: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        priceUnit: {
            type: String,
            default: "month"
        },
        deposit: {
            type: String,
            default: "1 Month"
        },
        rating: {
            type: Number,
            default: 4.8
        },
        reviewsCount: {
            type: Number,
            default: 1
        },
        occupancy: {
            type: String,
            default: "Available"
        },
        availability: {
            type: String,
            default: "Ready to Move"
        },
        hostName: {
            type: String,
            default: "Verified Host"
        },
        hostPhone: {
            type: String,
            default: "+91 98765 43210"
        },
        image: {
            type: String,
            required: true
        },
        gallery: {
            type: [String],
            default: []
        },
        amenities: {
            type: [String],
            default: []
        },
        description: {
            type: String,
            default: ""
        },
        isCustom: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Property", propertySchema);
