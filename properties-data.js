// Shared verified rental dataset (Rooms, PGs, 1BHKs, Cars, Bikes)
// Used across property-list, property-details, and dashboard pages with API fallback.

window.RENTEASE_DEFAULT_PROPERTIES = [
    {
        id: 1,
        title: "Green Valley Luxury PG (Co-ed)",
        category: "rooms",
        type: "PG",
        location: "5th Block, Koramangala, Bengaluru",
        price: 9500,
        priceUnit: "month",
        deposit: "₹9,500 (1 Month)",
        rating: 4.8,
        reviewsCount: 42,
        occupancy: "Co-ed PG",
        availability: "Immediate Move-in",
        hostName: "Ramesh Sharma (Host)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Food Included", "Attached Bath", "Power Backup", "No Brokerage"],
        description: "Modern, fully furnished co-ed PG with home-cooked 3-time meals, daily room cleaning, high-speed fiber internet, and 24/7 security surveillance."
    },
    {
        id: 2,
        title: "Skyline Boys Executive PG",
        category: "rooms",
        type: "PG",
        location: "Sector 2, HSR Layout, Bengaluru",
        price: 7500,
        priceUnit: "month",
        deposit: "₹7,500 (1 Month)",
        rating: 4.6,
        reviewsCount: 38,
        occupancy: "Boys Only",
        availability: "Immediate Move-in",
        hostName: "Karthik Gowda (Owner)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "Food Included", "Power Backup", "No Brokerage"],
        description: "Spacious twin and triple sharing rooms for students and working professionals. Located walking distance from tech hubs, with laundry and meal facilities."
    },
    {
        id: 3,
        title: "Serene Stays - Premium Girls PG",
        category: "rooms",
        type: "PG",
        location: "100ft Road, Indiranagar, Bengaluru",
        price: 11000,
        priceUnit: "month",
        deposit: "₹15,000",
        rating: 4.9,
        reviewsCount: 54,
        occupancy: "Girls Only",
        availability: "Available from Next Week",
        hostName: "Sunita Hegde (Superhost)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Food Included", "Attached Bath", "Power Backup"],
        description: "Safe and secure luxury accommodation for women with biometric entry, North & South Indian meals, gym access, and balcony rooms."
    },
    {
        id: 4,
        title: "Urban Nest 1BHK Furnished Flat",
        category: "rooms",
        type: "1BHK",
        location: "ITPL Main Road, Whitefield, Bengaluru",
        price: 18500,
        priceUnit: "month",
        deposit: "₹35,000",
        rating: 4.7,
        reviewsCount: 29,
        occupancy: "Independent 1BHK",
        availability: "Ready to Move",
        hostName: "Anand Verma (Owner)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Attached Bath", "Power Backup", "No Brokerage"],
        description: "Independent 1 BHK flat featuring modular kitchen, refrigerator, washing machine, living area with smart TV, and private covered car parking."
    },
    {
        id: 5,
        title: "Comfort Zone Studio Room",
        category: "rooms",
        type: "Single Room",
        location: "BTM 2nd Stage, near Udupi Garden, Bengaluru",
        price: 8200,
        priceUnit: "month",
        deposit: "₹10,000",
        rating: 4.5,
        reviewsCount: 22,
        occupancy: "Private Studio",
        availability: "Immediate Move-in",
        hostName: "Deepak Kumar (Host)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "Attached Bath", "No Brokerage"],
        description: "Quiet private single room with attached bath, wardrobe, and study table. Ideal for working professionals seeking privacy near Silk Board and metro."
    },
    {
        id: 6,
        title: "Zolo Oasis Co-living Private Room",
        category: "rooms",
        type: "Single Room",
        location: "Green Glen Layout, Bellandur, Bengaluru",
        price: 14000,
        priceUnit: "month",
        deposit: "₹14,000 (1 Month)",
        rating: 4.8,
        reviewsCount: 47,
        occupancy: "Single Room",
        availability: "Ready to Move",
        hostName: "Pooja Reddy (Manager)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Attached Bath", "Power Backup", "No Brokerage"],
        description: "Premium single occupancy room in a vibrant co-living community. Includes dedicated workspace, recreation lounge with pool table, and high-speed Wi-Fi."
    },
    {
        id: 7,
        title: "Bliss Studio Apartments (Single Occupancy)",
        category: "rooms",
        type: "Single Room",
        location: "12th Main, Indiranagar, Bengaluru",
        price: 13500,
        priceUnit: "month",
        deposit: "₹15,000",
        rating: 4.9,
        reviewsCount: 56,
        occupancy: "Private Studio",
        availability: "Ready to Move",
        hostName: "Vikram Malhotra (Superhost)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Attached Bath", "Power Backup", "No Brokerage"],
        description: "Chic modern studio apartment with balcony view, pantry counter, smart TV, high-speed WiFi, and 24/7 security in the heart of Indiranagar."
    },
    {
        id: 8,
        title: "Greenwood Executive Co-living & Suites",
        category: "rooms",
        type: "PG",
        location: "Phase 1, Electronic City, Bengaluru",
        price: 8800,
        priceUnit: "month",
        deposit: "₹8,800 (1 Month)",
        rating: 4.7,
        reviewsCount: 31,
        occupancy: "Co-ed (Separate Wings)",
        availability: "Immediate Move-in",
        hostName: "Manoj Swamy (Host)",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["WiFi", "AC", "Food Included", "Attached Bath", "Power Backup"],
        description: "Executive co-living suites near major tech parks. 3 delicious meals served daily, gym, laundry, indoor games, and blazing fast fiber Wi-Fi."
    },
    {
        id: 9,
        title: "Hyundai Creta SX Automatic (Self Drive)",
        category: "cars",
        type: "Car",
        location: "Koramangala 4th Block, Bengaluru",
        price: 16500,
        priceUnit: "month",
        deposit: "₹10,000 Refundable",
        rating: 4.8,
        reviewsCount: 34,
        occupancy: "5 Seater SUV • Petrol",
        availability: "Instant Pickup",
        hostName: "Arjun Mobility Hub",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["AC", "No Brokerage"],
        description: "Well-maintained 5-seater automatic SUV ideal for city commutes and weekend road trips. Includes comprehensive insurance, FASTag, and 24/7 roadside assistance."
    },
    {
        id: 10,
        title: "Maruti Swift ZXI+ Hatchback",
        category: "cars",
        type: "Car",
        location: "Indiranagar Metro Station, Bengaluru",
        price: 11500,
        priceUnit: "month",
        deposit: "₹5,000 Refundable",
        rating: 4.7,
        reviewsCount: 28,
        occupancy: "5 Seater • Manual",
        availability: "Ready for Pickup",
        hostName: "Metro Drive Rentals",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["AC", "No Brokerage"],
        description: "Fuel-efficient hatchback with Apple CarPlay, reverse camera, and spotless interiors. Flexible monthly and weekly self-drive packages."
    },
    {
        id: 11,
        title: "Royal Enfield Classic 350 (BS6)",
        category: "bikes",
        type: "Bike",
        location: "HSR Layout Sector 1, Bengaluru",
        price: 6200,
        priceUnit: "month",
        deposit: "₹3,000 Refundable",
        rating: 4.9,
        reviewsCount: 61,
        occupancy: "Cruiser Bike • 350cc",
        availability: "Immediate Pickup",
        hostName: "RideEase Fleet",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["No Brokerage"],
        description: "Smooth BS6 Classic 350 with dual-channel ABS, complimentary ISI helmet, phone mount, and zero maintenance headaches."
    },
    {
        id: 12,
        title: "Honda Activa 6G / Ather EV Commuter",
        category: "bikes",
        type: "Bike",
        location: "BTM Layout 2nd Stage, Bengaluru",
        price: 3800,
        priceUnit: "month",
        deposit: "₹2,000 Refundable",
        rating: 4.7,
        reviewsCount: 45,
        occupancy: "Automatic Scooter",
        availability: "Instant Pickup",
        hostName: "CityScoot Partners",
        hostPhone: "+91 98765 43210",
        image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: ["No Brokerage"],
        description: "Lightweight daily commuter scooter with great mileage, under-seat storage, and complimentary helmet. Ideal for college and office commutes."
    }
];

window.getLocalPropertiesList = function () {
    try {
        const custom = JSON.parse(localStorage.getItem("rentease_custom_properties") || "[]");
        return [...custom, ...window.RENTEASE_DEFAULT_PROPERTIES];
    } catch (e) {
        return [...window.RENTEASE_DEFAULT_PROPERTIES];
    }
};

window.fetchPropertiesFromServerOrLocal = async function () {
    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/properties");
            if (res.ok) {
                const payload = await res.json();
                if (Array.isArray(payload.properties) && payload.properties.length > 0) {
                    const custom = JSON.parse(localStorage.getItem("rentease_custom_properties") || "[]");
                    const serverIds = new Set(payload.properties.map((p) => String(p.id || p._id)));
                    const extraLocal = custom.filter((c) => !serverIds.has(String(c.id)));
                    return [...extraLocal, ...payload.properties];
                }
            }
        } catch (err) {
            // Fall back to local dataset if Express backend isn't running
        }
    }
    return window.getLocalPropertiesList();
};
