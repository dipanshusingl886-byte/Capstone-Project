const express = require("express");
const Visit = require("../models/Visit");

const router = express.Router();

// GET /api/visits
router.get("/", async (req, res) => {
    try {
        const visits = await Visit.find().sort({ createdAt: -1 }).lean();
        res.json({ count: visits.length, visits });
    } catch (error) {
        res.status(500).json({ message: "Failed to load visits.", error: error.message });
    }
});

// POST /api/visits
router.post("/", async (req, res) => {
    try {
        const { propertyId, propertyTitle, visitorName, visitorContact, visitDate, timeSlot } = req.body;
        if (!propertyId || !propertyTitle || !visitDate || !timeSlot) {
            return res.status(400).json({ message: "Property, visitDate, and timeSlot are required." });
        }

        const visit = await Visit.create({
            propertyId: String(propertyId),
            propertyTitle,
            visitorName: visitorName || "Tenant",
            visitorContact: visitorContact || "",
            visitDate,
            timeSlot
        });

        res.status(201).json({ message: "Visit scheduled successfully.", visit });
    } catch (error) {
        res.status(500).json({ message: "Failed to schedule visit.", error: error.message });
    }
});

// DELETE /api/visits/:id
router.delete("/:id", async (req, res) => {
    try {
        const deleted = await Visit.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: "Visit appointment not found." });
        }
        res.json({ message: "Visit cancelled successfully." });
    } catch (error) {
        res.status(500).json({ message: "Failed to cancel visit.", error: error.message });
    }
});

module.exports = router;
