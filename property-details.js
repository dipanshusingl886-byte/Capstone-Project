// Property Details Page Logic

let currentProperty = null;
let allPropertiesList = [];

function getPropId(item) {
    return String(item.id || item._id);
}

function showDetailsToast(message, isSuccess = false) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    document.getElementById("toastMsg").innerText = message;
    document.getElementById("toastIcon").innerText = isSuccess ? "🎉" : "🔔";
    toast.className = "toast show" + (isSuccess ? " success" : "");
    setTimeout(() => toast.classList.remove("show"), 3500);
}

function getSavedFavoritesSet() {
    try {
        const stored = localStorage.getItem("rentease_saved_props");
        return new Set(stored ? JSON.parse(stored).map(String) : []);
    } catch (e) {
        return new Set();
    }
}

function renderFavoriteState(propId) {
    const favBtn = document.getElementById("detailFavBtn");
    if (!favBtn) return;
    const saved = getSavedFavoritesSet();
    const isFav = saved.has(String(propId));
    favBtn.textContent = isFav ? "❤️ Saved" : "🤍 Save";
    favBtn.classList.toggle("active", isFav);
}

function toggleFavoriteDetail() {
    if (!currentProperty) return;
    const id = getPropId(currentProperty);
    const saved = getSavedFavoritesSet();

    if (saved.has(id)) {
        saved.delete(id);
        showDetailsToast("Removed from saved rentals");
    } else {
        saved.add(id);
        showDetailsToast("Saved to your favorites ❤️", true);
    }

    try {
        localStorage.setItem("rentease_saved_props", JSON.stringify([...saved]));
    } catch (e) {
        // Ignore storage errors
    }
    renderFavoriteState(id);
}

function renderPropertyDetails(property) {
    currentProperty = property;
    const id = getPropId(property);

    document.title = `RentEase - ${property.title}`;
    document.getElementById("breadcrumbTitle").innerText = property.title;
    document.getElementById("detailMainImg").src = property.image;
    document.getElementById("detailMainImg").alt = property.title;
    document.getElementById("detailTypeBadge").innerText = property.type;
    document.getElementById("detailRatingPill").innerText = `⭐ ${property.rating || 4.8} (${property.reviewsCount || 25} reviews)`;
    document.getElementById("detailTitle").innerText = property.title;
    document.getElementById("detailLocation").innerText = `📍 ${property.location}`;

    document.getElementById("specType").innerText = property.type;
    document.getElementById("specOccupancy").innerText = property.occupancy || "Available";
    document.getElementById("specAvailability").innerText = property.availability || "Immediate Move-in";

    document.getElementById("detailDescription").innerText =
        property.description ||
        "Verified zero-brokerage rental on RentEase with transparent terms and instant host connect.";

    document.getElementById("detailPrice").innerText = `₹${Number(property.price).toLocaleString("en-IN")}`;
    document.getElementById("detailPriceUnit").innerText = `/ ${property.priceUnit || "month"}`;
    document.getElementById("detailDeposit").innerText = `Deposit: ${property.deposit}`;
    document.getElementById("detailHostName").innerText = property.hostName || "Verified Host";

    const phone = property.hostPhone ? property.hostPhone.replace(/\D/g, "") : "919876543210";
    const msg = encodeURIComponent(`Hi, I found "${property.title}" on RentEase and want to book a visit.`);
    document.getElementById("detailWhatsAppBtn").href = `https://wa.me/${phone}?text=${msg}`;
    document.getElementById("detailCallBtn").href = `tel:+${phone}`;

    // Gallery thumbnails
    const thumbsRow = document.getElementById("detailThumbsRow");
    const photos =
        Array.isArray(property.gallery) && property.gallery.length > 0
            ? property.gallery
            : [property.image];
    thumbsRow.innerHTML = photos
        .map(
            (url, idx) => `
            <img src="${url}" alt="Photo ${idx + 1}" class="thumb-item ${url === property.image ? "active" : ""}" data-src="${url}">
        `
        )
        .join("");

    thumbsRow.querySelectorAll(".thumb-item").forEach((thumb) => {
        thumb.addEventListener("click", () => {
            document.getElementById("detailMainImg").src = thumb.getAttribute("data-src");
            thumbsRow.querySelectorAll(".thumb-item").forEach((t) => t.classList.remove("active"));
            thumb.classList.add("active");
        });
    });

    // Amenities
    const amenitiesGrid = document.getElementById("detailAmenitiesGrid");
    const amens = Array.isArray(property.amenities) ? property.amenities : ["No Brokerage"];
    amenitiesGrid.innerHTML = amens.map((a) => `<span class="amenity-pill">✓ ${a}</span>`).join("");

    renderFavoriteState(id);
    renderSimilarProperties(property);

    document.getElementById("notFoundState").hidden = true;
    document.getElementById("detailsContent").hidden = false;
}

function renderSimilarProperties(property) {
    const currentId = getPropId(property);
    const similar = allPropertiesList
        .filter((p) => getPropId(p) !== currentId && (p.category === property.category || p.type === property.type))
        .slice(0, 3);

    const section = document.getElementById("similarSection");
    const grid = document.getElementById("similarGrid");
    if (!section || !grid || similar.length === 0) return;

    grid.innerHTML = similar
        .map(
            (item) => `
            <a href="property-details.html?id=${encodeURIComponent(getPropId(item))}" class="similar-card">
                <img src="${item.image}" alt="${item.title}" loading="lazy">
                <div class="similar-body">
                    <div class="similar-price">₹${Number(item.price).toLocaleString("en-IN")} / ${item.priceUnit || "mo"}</div>
                    <div class="similar-title">${item.title}</div>
                    <div class="similar-loc">📍 ${item.location}</div>
                </div>
            </a>
        `
        )
        .join("");

    section.hidden = false;
}

async function handleDetailVisitSubmit(event) {
    event.preventDefault();
    if (!currentProperty) return;

    const visitorName = document.getElementById("visitorName").value.trim();
    const visitorContact = document.getElementById("visitorPhone").value.trim();
    const visitDate = document.getElementById("detailVisitDate").value;
    const timeSlot = document.getElementById("detailVisitSlot").value;

    const payload = {
        propertyId: getPropId(currentProperty),
        propertyTitle: currentProperty.title,
        visitorName,
        visitorContact,
        visitDate,
        timeSlot,
        createdAt: new Date().toISOString()
    };

    if (window.location.protocol !== "file:") {
        try {
            await fetch("/api/visits", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (err) {
            // Fall back to localStorage below
        }
    }

    try {
        const visits = JSON.parse(localStorage.getItem("rentease_visits") || "[]");
        visits.unshift(payload);
        localStorage.setItem("rentease_visits", JSON.stringify(visits));
    } catch (e) {
        // Ignore storage errors
    }

    const confirmBox = document.getElementById("visitConfirmationBox");
    if (confirmBox) {
        confirmBox.innerHTML = `✅ <strong>Visit Confirmed!</strong> ${visitorName}, your appointment for <em>${currentProperty.title}</em> is set for <strong>${visitDate}</strong> (${timeSlot}).`;
        confirmBox.hidden = false;
    }

    showDetailsToast("Visit appointment confirmed! 🎉", true);
}

window.addEventListener("DOMContentLoaded", async () => {
    allPropertiesList = await window.fetchPropertiesFromServerOrLocal();

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");

    let target = null;
    if (idParam) {
        target = allPropertiesList.find((p) => getPropId(p) === String(idParam));

        if (!target && window.location.protocol !== "file:") {
            try {
                const res = await fetch(`/api/properties/${encodeURIComponent(idParam)}`);
                if (res.ok) {
                    const data = await res.json();
                    target = data.property || null;
                }
            } catch (e) {
                // Ignore
            }
        }
    } else if (allPropertiesList.length > 0) {
        target = allPropertiesList[0];
    }

    if (!target) {
        document.getElementById("breadcrumbTitle").innerText = "Not Found";
        document.getElementById("notFoundState").hidden = false;
        document.getElementById("detailsContent").hidden = true;
        return;
    }

    renderPropertyDetails(target);

    // Pre-fill active user details & min visit date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateInput = document.getElementById("detailVisitDate");
    if (dateInput) {
        dateInput.min = tomorrow.toISOString().split("T")[0];
        dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    if (typeof window.getActiveUser === "function") {
        const user = window.getActiveUser();
        if (user) {
            if (user.name) document.getElementById("visitorName").value = user.name;
            if (user.email) document.getElementById("visitorPhone").value = user.email;
        }
    }

    document.getElementById("detailFavBtn").addEventListener("click", toggleFavoriteDetail);
    document.getElementById("detailShareBtn").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showDetailsToast("Property link copied to clipboard! 🔗", true);
        } catch (e) {
            showDetailsToast("Share URL: " + window.location.href);
        }
    });
    document.getElementById("detailVisitForm").addEventListener("submit", handleDetailVisitSubmit);
});
