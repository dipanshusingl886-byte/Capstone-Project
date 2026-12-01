const express = require("express");
const mongoose = require("mongoose");
const Property = require("../models/Property");

const router = express.Router();

// GET /api/properties
router.get("/", async (req, res) => {
    try {
        const { search, category, type, maxPrice, amenities, sort } = req.query;
        const filter = {};

        if (category && category !== "all") {
            filter.category = category.toLowerCase();
        }
        if (type && type !== "all") {
            filter.type = type;
        }
        if (maxPrice && maxPrice !== "all") {
            filter.price = { $lte: Number(maxPrice) };
        }
        if (amenities) {
            const amList = amenities.split(",").map((s) => s.trim()).filter(Boolean);
            if (amList.length > 0) {
                filter.amenities = { $all: amList };
            }
        }
        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [{ title: regex }, { location: regex }, { type: regex }];
        }

        let sortOption = { isCustom: -1, id: 1, createdAt: -1 };
        if (sort === "price-asc") sortOption = { price: 1 };
        else if (sort === "price-desc") sortOption = { price: -1 };
        else if (sort === "rating-desc") sortOption = { rating: -1 };
        else if (sort === "newest") sortOption = { isCustom: -1, createdAt: -1 };

        const properties = await Property.find(filter).sort(sortOption).lean();
        res.json({ count: properties.length, properties });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch properties.", error: error.message });
    }
});

// GET /api/properties/:id
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        let property = null;

        if (!Number.isNaN(Number(id))) {
            property = await Property.findOne({ id: Number(id) }).lean();
        }
        if (!property && mongoose.Types.ObjectId.isValid(id)) {
            property = await Property.findById(id).lean();
        }

        if (!property) {
            return res.status(404).json({ message: "Property not found." });
        }
        res.json({ property });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch property details.", error: error.message });
    }
});

// POST /api/properties
router.post("/", async (req, res) => {
    try {
        const {
            title,
            category,
            type,
            location,
            price,
            deposit,
            occupancy,
            hostName,
            hostPhone,
            image,
            gallery,
            amenities,
            description
        } = req.body;

        if (!title || !type || !location || !price) {
            return res.status(400).json({ message: "Title, type, location, and price are required." });
        }

        const resolvedCategory =
            category || (type === "Car" ? "cars" : type === "Bike" ? "bikes" : "rooms");

        const created = await Property.create({
            id: Date.now(),
            title,
            category: resolvedCategory,
            type,
            location,
            price: Number(price),
            deposit: deposit || "1 Month",
            occupancy: occupancy || "Available",
            hostName: hostName || "Verified Owner",
            hostPhone: hostPhone || "+91 98765 43210",
            image:
                image ||
                "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
            gallery: Array.isArray(gallery) && gallery.length > 0 ? gallery : [image].filter(Boolean),
            amenities: Array.isArray(amenities) ? amenities : ["No Brokerage"],
            description: description || "",
            rating: 5.0,
            reviewsCount: 1,
            isCustom: true
        });

        res.status(201).json({ message: "Property created.", property: created });
    } catch (error) {
        res.status(500).json({ message: "Failed to create property.", error: error.message });
    }
});

// DELETE /api/properties/:id
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        let deleted = null;
        if (!Number.isNaN(Number(id))) {
            deleted = await Property.findOneAndDelete({ id: Number(id) });
        }
        if (!deleted && mongoose.Types.ObjectId.isValid(id)) {
            deleted = await Property.findByIdAndDelete(id);
        }
        if (!deleted) {
            return res.status(404).json({ message: "Property not found." });
        }
        res.json({ message: "Property deleted." });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete property.", error: error.message });
    }
});

module.exports = router;
