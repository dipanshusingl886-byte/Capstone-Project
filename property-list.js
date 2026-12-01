// Property Listing Page Logic (Externalized from property-list.html)

let allPropertiesCache = [];
const selectedAmenities = new Set();
let savedPropertyIds = new Set();
let currentModalProperty = null;
let activeCategoryFilter = "all";

function getPropId(item) {
    return String(item.id || item._id);
}

function getPropCategory(item) {
    if (item.category) return item.category.toLowerCase();
    const t = (item.type || "").toLowerCase();
    if (t === "car") return "cars";
    if (t === "bike") return "bikes";
    return "rooms";
}

function loadSavedFavorites() {
    try {
        const stored = localStorage.getItem("rentease_saved_props");
        if (stored) {
            savedPropertyIds = new Set(JSON.parse(stored).map(String));
        }
    } catch (e) {
        console.error("Error reading saved properties", e);
    }
}

function toggleSave(id) {
    const key = String(id);
    if (savedPropertyIds.has(key)) {
        savedPropertyIds.delete(key);
        showToast("Removed from saved list");
    } else {
        savedPropertyIds.add(key);
        showToast("Saved to your favorites ❤️");
    }
    try {
        localStorage.setItem("rentease_saved_props", JSON.stringify([...savedPropertyIds]));
    } catch (e) {
        // Ignore storage errors
    }
    renderListings();
}

function toggleAmenity(el) {
    const amenity = el.getAttribute("data-amenity");
    if (selectedAmenities.has(amenity)) {
        selectedAmenities.delete(amenity);
        el.classList.remove("active");
    } else {
        selectedAmenities.add(amenity);
        el.classList.add("active");
    }
    renderListings();
}

function selectTypePill(btn, type) {
    document.querySelectorAll(".type-pill").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");

    const typeFilter = document.getElementById("typeFilter");
    if (type === "rooms") {
        activeCategoryFilter = "rooms";
        if (typeFilter) typeFilter.value = "all";
    } else if (type === "Car") {
        activeCategoryFilter = "cars";
        if (typeFilter) typeFilter.value = "Car";
    } else if (type === "Bike") {
        activeCategoryFilter = "bikes";
        if (typeFilter) typeFilter.value = "Bike";
    } else {
        activeCategoryFilter = "all";
        if (typeFilter) typeFilter.value = type;
    }

    renderListings();
}

function syncPillsWithTypeFilter(type) {
    if (type === "all") activeCategoryFilter = "all";
    else if (type === "Car") activeCategoryFilter = "cars";
    else if (type === "Bike") activeCategoryFilter = "bikes";
    else activeCategoryFilter = "rooms";

    document.querySelectorAll(".type-pill").forEach((pill) => {
        const pillType = pill.getAttribute("data-type");
        if (pillType === type) {
            pill.classList.add("active");
        } else {
            pill.classList.remove("active");
        }
    });
}

function resetFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("typeFilter").value = "all";
    document.getElementById("budgetFilter").value = "all";
    document.getElementById("sortFilter").value = "recommended";
    activeCategoryFilter = "all";

    selectedAmenities.clear();
    document.querySelectorAll(".amenity-chip").forEach((c) => c.classList.remove("active"));
    syncPillsWithTypeFilter("all");

    if (window.history && window.history.replaceState) {
        window.history.replaceState({}, "", "property-list.html");
    }

    renderListings();
    showToast("Filters reset to default 🔄");
}

function renderListings() {
    const container = document.getElementById("listingsContainer");
    if (!container) return;

    const allProps = allPropertiesCache.length > 0 ? allPropertiesCache : window.getLocalPropertiesList();

    const statTotalEl = document.getElementById("statTotalUnits");
    if (statTotalEl) statTotalEl.innerText = allProps.length;

    const searchVal = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
    const typeVal = document.getElementById("typeFilter")?.value || "all";
    const budgetVal = document.getElementById("budgetFilter")?.value || "all";
    const sortVal = document.getElementById("sortFilter")?.value || "recommended";

    const filtered = allProps.filter((item) => {
        const itemCategory = getPropCategory(item);
        const matchCategory =
            activeCategoryFilter === "all" || itemCategory === activeCategoryFilter;

        const matchSearch =
            searchVal === "" ||
            item.title.toLowerCase().includes(searchVal) ||
            item.location.toLowerCase().includes(searchVal) ||
            (item.type || "").toLowerCase().includes(searchVal) ||
            itemCategory.includes(searchVal);

        const matchType = typeVal === "all" || item.type === typeVal;

        let matchBudget = true;
        if (budgetVal !== "all") {
            matchBudget = Number(item.price) <= parseInt(budgetVal, 10);
        }

        let matchAmenities = true;
        if (selectedAmenities.size > 0) {
            for (const am of selectedAmenities) {
                if (!item.amenities || !item.amenities.includes(am)) {
                    matchAmenities = false;
                    break;
                }
            }
        }

        return matchCategory && matchSearch && matchType && matchBudget && matchAmenities;
    });

    if (sortVal === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortVal === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortVal === "rating-desc") {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortVal === "newest") {
        filtered.sort((a, b) => (b.isCustom ? 1 : 0) - (a.isCustom ? 1 : 0));
    }

    const resultsCountEl = document.getElementById("resultsCount");
    if (resultsCountEl) {
        resultsCountEl.innerText = `Showing ${filtered.length} of ${allProps.length} verified rentals`;
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🏠🔍</div>
                <h3 class="empty-title">No matching rentals found</h3>
                <p class="empty-desc">Try clearing some filters or adjusting your budget to explore more verified rooms, PGs, cars, and bikes.</p>
                <button class="btn-card-primary" onclick="resetFilters()">Reset All Filters</button>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map((item) => createCardHTML(item)).join("");
}

function createCardHTML(item) {
    const id = getPropId(item);
    const isFav = savedPropertyIds.has(id);
    const detailsUrl = `property-details.html?id=${encodeURIComponent(id)}`;
    return `
        <div class="property-card" id="prop-${id}">
            <div class="card-image-wrap">
                <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'">
                <span class="badge-type">${item.type}</span>
                ${item.isCustom ? `<span class="badge-new">✨ Just Listed</span>` : ""}
                <span class="badge-rating">⭐ ${item.rating || 4.8} <span>(${item.reviewsCount || 20})</span></span>
                <button class="btn-fav" onclick="toggleSave('${id}')" title="${isFav ? "Remove from saved" : "Save listing"}">
                    ${isFav ? "❤️" : "🤍"}
                </button>
            </div>

            <div class="card-body">
                <div class="card-price-row">
                    <div>
                        <span class="price-text">₹${Number(item.price).toLocaleString("en-IN")}</span>
                        <span class="price-period">/ ${item.priceUnit || "month"}</span>
                    </div>
                    <span class="deposit-text">${item.deposit}</span>
                </div>

                <span class="badge-occupancy">${item.occupancy || "Available"}</span>

                <h3 class="card-title">${item.title}</h3>
                <div class="card-location">📍 ${item.location}</div>

                <div class="card-amenities">
                    ${(item.amenities || []).slice(0, 4).map((a) => `<span class="amenity-tag">${a}</span>`).join("")}
                    ${(item.amenities || []).length > 4 ? `<span class="amenity-tag">+${item.amenities.length - 4} more</span>` : ""}
                </div>

                <div class="card-actions">
                    <a href="${detailsUrl}" class="btn-card-outline btn-card-link">View Details</a>
                    <button class="btn-card-primary" onclick="openScheduleModal('${id}')">Book Visit</button>
                </div>
            </div>
        </div>
    `;
}

function openDetailsModal(id) {
    const property = allPropertiesCache.find((p) => getPropId(p) === String(id));
    if (!property) return;
    currentModalProperty = property;

    document.getElementById("modalImg").src = property.image;
    document.getElementById("modalTitle").innerText = property.title;
    document.getElementById("modalLocation").innerText = `📍 ${property.location}`;
    document.getElementById("modalPrice").innerText = `₹${Number(property.price).toLocaleString("en-IN")} / mo`;
    document.getElementById("modalDeposit").innerText = `Deposit: ${property.deposit}`;
    document.getElementById("modalDesc").innerText =
        property.description || "Fully verified rental with transparent pricing and zero brokerage.";
    document.getElementById("modalType").innerText = property.type;
    document.getElementById("modalOccupancy").innerText = property.occupancy || "Co-ed";

    const galleryContainer = document.getElementById("modalGalleryThumbs");
    if (galleryContainer) {
        const photos = property.gallery && property.gallery.length > 0 ? property.gallery : [property.image];
        galleryContainer.innerHTML = photos
            .map(
                (imgUrl, i) => `
                <img src="${imgUrl}" alt="Thumbnail ${i + 1}" class="modal-gallery-thumb ${imgUrl === property.image ? "active" : ""}" onclick="selectModalImage(this, '${imgUrl}')">
            `
            )
            .join("");
    }

    document.getElementById("modalHostName").innerText = property.hostName || "Verified Landlord";
    const phone = property.hostPhone ? property.hostPhone.replace(/\D/g, "") : "919876543210";
    const msg = encodeURIComponent(
        `Hi, I found your listing "${property.title}" on RentEase and would like more details.`
    );

    document.getElementById("modalWhatsAppBtn").href = `https://wa.me/${phone}?text=${msg}`;
    document.getElementById("modalCallBtn").href = `tel:+${phone}`;

    openModal("propertyModal");
}

function selectModalImage(thumbEl, src) {
    document.getElementById("modalImg").src = src;
    document.querySelectorAll(".modal-gallery-thumb").forEach((t) => t.classList.remove("active"));
    thumbEl.classList.add("active");
}

function openScheduleModal(id) {
    openDetailsModal(id);
    setTimeout(() => {
        const modalBox = document.querySelector("#propertyModal .modal-box");
        if (modalBox) modalBox.scrollTo({ top: modalBox.scrollHeight, behavior: "smooth" });
    }, 100);
}

async function handleScheduleVisit(e) {
    e.preventDefault();
    const date = document.getElementById("visitDate").value;
    const slot = document.getElementById("visitSlot").value;
    const propTitle = currentModalProperty ? currentModalProperty.title : "Property";
    const propId = currentModalProperty ? getPropId(currentModalProperty) : "";

    const visitRecord = {
        propertyId: propId,
        propertyTitle: propTitle,
        visitDate: date,
        timeSlot: slot,
        createdAt: new Date().toISOString()
    };

    if (window.location.protocol !== "file:") {
        try {
            await fetch("/api/visits", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(visitRecord)
            });
        } catch (err) {
            // Fall back to localStorage below
        }
    }

    try {
        const visits = JSON.parse(localStorage.getItem("rentease_visits") || "[]");
        visits.unshift(visitRecord);
        localStorage.setItem("rentease_visits", JSON.stringify(visits));
    } catch (err) {
        // Ignore storage errors
    }

    closeModal("propertyModal");
    showToast(
        `Visit booked for ${propTitle} on ${date} (${slot})! Check your email for owner directions. 🎉`,
        true
    );
}

function openPostModal() {
    openModal("postPropertyModal");
}

function selectPresetPhoto(el, url) {
    document.querySelectorAll(".photo-pick-option").forEach((opt) => opt.classList.remove("selected"));
    el.classList.add("selected");
    document.getElementById("postImageUrl").value = url;
}

function updatePhotoPreview() {
    document.querySelectorAll(".photo-pick-option").forEach((opt) => opt.classList.remove("selected"));
}

async function handlePostProperty(e) {
    e.preventDefault();
    const title = document.getElementById("postTitle").value.trim();
    const type = document.getElementById("postType").value;
    const occupancy = document.getElementById("postOccupancy").value;
    const location = document.getElementById("postLocation").value.trim();
    const price = parseInt(document.getElementById("postPrice").value, 10);
    const deposit = document.getElementById("postDeposit").value.trim();
    const image =
        document.getElementById("postImageUrl").value.trim() ||
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";
    const hostName = document.getElementById("postHostName").value.trim();
    const hostPhone = document.getElementById("postHostPhone").value.trim();
    const description =
        document.getElementById("postDesc").value.trim() ||
        `${type} available for rent in ${location}. Features verified listing and zero brokerage.`;

    const selectedAmens = [];
    document.querySelectorAll('input[name="postAmenity"]:checked').forEach((cb) => {
        selectedAmens.push(cb.value);
    });

    const category = type === "Car" ? "cars" : type === "Bike" ? "bikes" : "rooms";

    let newProperty = {
        id: Date.now(),
        title,
        category,
        type,
        occupancy,
        location,
        price,
        priceUnit: "month",
        deposit,
        rating: 5.0,
        reviewsCount: 1,
        availability: "Ready to Move",
        hostName: `${hostName} (Owner)`,
        hostPhone,
        image,
        gallery: [
            image,
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"
        ],
        amenities: selectedAmens.length > 0 ? selectedAmens : ["WiFi", "No Brokerage"],
        description,
        isCustom: true
    };

    let savedOnServer = false;
    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/properties", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newProperty)
            });
            if (res.ok) {
                const payload = await res.json();
                if (payload.property) {
                    newProperty = payload.property;
                    savedOnServer = true;
                }
            }
        } catch (err) {
            // Fall back to localStorage
        }
    }

    if (!savedOnServer) {
        try {
            const existing = JSON.parse(localStorage.getItem("rentease_custom_properties") || "[]");
            existing.unshift(newProperty);
            localStorage.setItem("rentease_custom_properties", JSON.stringify(existing));
        } catch (err) {
            console.error("Error saving custom property", err);
        }
    }

    allPropertiesCache.unshift(newProperty);
    closeModal("postPropertyModal");
    document.getElementById("postPropertyForm").reset();
    renderListings();

    const newId = getPropId(newProperty);
    setTimeout(() => {
        const newCard = document.getElementById(`prop-${newId}`);
        if (newCard) {
            newCard.scrollIntoView({ behavior: "smooth", block: "center" });
            newCard.style.boxShadow = "0 0 0 3px #10b981";
            setTimeout(() => (newCard.style.boxShadow = ""), 2500);
        }
    }, 200);

    showToast("Property listed successfully! It is now visible to all tenants 🚀", true);
}

function openModal(id) {
    document.getElementById(id).classList.add("active");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("active");
}

function closeModalOnOutside(e, id) {
    if (e.target.id === id) {
        closeModal(id);
    }
}

function showToast(message, isSuccess = false) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    document.getElementById("toastMsg").innerText = message;
    document.getElementById("toastIcon").innerText = isSuccess ? "🎉" : "🔔";
    toast.className = "toast show" + (isSuccess ? " success" : "");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

function applyUrlFilters() {
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get("search");
    const categoryParam = (params.get("category") || "").toLowerCase();
    const typeParam = params.get("type");

    if (searchParam) {
        const searchInput = document.getElementById("searchInput");
        if (searchInput) searchInput.value = searchParam;
    }

    if (categoryParam === "rooms") {
        activeCategoryFilter = "rooms";
        syncPillsWithTypeFilter("rooms");
    } else if (categoryParam === "cars") {
        activeCategoryFilter = "cars";
        const typeFilter = document.getElementById("typeFilter");
        if (typeFilter) typeFilter.value = "Car";
        syncPillsWithTypeFilter("Car");
    } else if (categoryParam === "bikes") {
        activeCategoryFilter = "bikes";
        const typeFilter = document.getElementById("typeFilter");
        if (typeFilter) typeFilter.value = "Bike";
        syncPillsWithTypeFilter("Bike");
    } else if (typeParam) {
        const typeFilter = document.getElementById("typeFilter");
        if (typeFilter) typeFilter.value = typeParam;
        syncPillsWithTypeFilter(typeParam);
    }

    if (params.get("action") === "list" || window.location.hash === "#list") {
        openPostModal();
    }
}

window.addEventListener("DOMContentLoaded", async () => {
    loadSavedFavorites();
    applyUrlFilters();

    allPropertiesCache = await window.fetchPropertiesFromServerOrLocal();
    renderListings();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateInput = document.getElementById("visitDate");
    if (dateInput) {
        dateInput.min = tomorrow.toISOString().split("T")[0];
        dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    document.getElementById("searchInput").addEventListener("input", renderListings);
    document.getElementById("typeFilter").addEventListener("change", () => {
        syncPillsWithTypeFilter(document.getElementById("typeFilter").value);
        renderListings();
    });
    document.getElementById("budgetFilter").addEventListener("change", renderListings);
    document.getElementById("sortFilter").addEventListener("change", renderListings);
});
