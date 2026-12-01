// Tenant Dashboard Page Logic (Externalized from dashboard.html)

let allDashboardProps = [];
let scheduledVisitsCache = [];
const selectedAmenities = new Set();
let savedPropertyIds = new Set();
let currentModalProperty = null;

function getPropId(item) {
    return String(item.id || item._id);
}

window.addEventListener("DOMContentLoaded", async () => {
    loadSavedFavorites();
    await loadUserProfile();

    allDashboardProps = await window.fetchPropertiesFromServerOrLocal();
    await loadScheduledVisits();

    const totalCountEl = document.getElementById("totalListingsCount");
    if (totalCountEl) totalCountEl.innerText = allDashboardProps.length;

    renderListings();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const visitDateEl = document.getElementById("visitDate");
    if (visitDateEl) {
        visitDateEl.min = tomorrow.toISOString().split("T")[0];
        visitDateEl.value = tomorrow.toISOString().split("T")[0];
    }

    document.getElementById("searchInput").addEventListener("input", renderListings);
    document.getElementById("typeFilter").addEventListener("change", renderListings);
    document.getElementById("budgetFilter").addEventListener("change", renderListings);
    document.getElementById("sortFilter").addEventListener("change", renderListings);
});

function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => btn.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((content) => content.classList.remove("active"));

    if (tabName === "browse") {
        document.getElementById("tabBrowseBtn").classList.add("active");
        document.getElementById("tab-browse").classList.add("active");
    } else if (tabName === "saved") {
        document.getElementById("tabSavedBtn").classList.add("active");
        document.getElementById("tab-saved").classList.add("active");
        renderSavedListings();
    } else if (tabName === "visits") {
        document.getElementById("tabVisitsBtn").classList.add("active");
        document.getElementById("tab-visits").classList.add("active");
        renderScheduledVisits();
    } else if (tabName === "profile") {
        document.getElementById("tabProfileBtn").classList.add("active");
        document.getElementById("tab-profile").classList.add("active");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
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

function resetFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("typeFilter").value = "all";
    document.getElementById("budgetFilter").value = "all";
    document.getElementById("sortFilter").value = "recommended";
    selectedAmenities.clear();
    document.querySelectorAll(".amenity-chip").forEach((c) => c.classList.remove("active"));
    renderListings();
    showToast("Filters reset to default");
}

function renderListings() {
    const container = document.getElementById("listingsContainer");
    const searchVal = document.getElementById("searchInput").value.trim().toLowerCase();
    const typeVal = document.getElementById("typeFilter").value;
    const budgetVal = document.getElementById("budgetFilter").value;
    const sortVal = document.getElementById("sortFilter")
        ? document.getElementById("sortFilter").value
        : "recommended";

    const allProps =
        allDashboardProps.length > 0 ? allDashboardProps : window.getLocalPropertiesList();

    const totalCountEl = document.getElementById("totalListingsCount");
    if (totalCountEl) totalCountEl.innerText = allProps.length;

    const filtered = allProps.filter((item) => {
        const matchSearch =
            searchVal === "" ||
            item.title.toLowerCase().includes(searchVal) ||
            item.location.toLowerCase().includes(searchVal);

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

        return matchSearch && matchType && matchBudget && matchAmenities;
    });

    if (sortVal === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortVal === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortVal === "rating-desc") {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    document.getElementById("resultsCount").innerText = `Showing ${filtered.length} of ${allProps.length} properties`;

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🏠🔍</div>
                <h3 class="empty-title">No rooms or PGs found</h3>
                <p class="empty-desc">Try clearing some amenity filters or increasing your budget to view more available rentals.</p>
                <button class="btn-primary" onclick="resetFilters()">Reset All Filters</button>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map((item) => createCardHTML(item)).join("");
}

function renderSavedListings() {
    const container = document.getElementById("savedContainer");
    const allProps =
        allDashboardProps.length > 0 ? allDashboardProps : window.getLocalPropertiesList();
    const savedItems = allProps.filter((item) => savedPropertyIds.has(getPropId(item)));

    document.getElementById("savedCountText").innerText = `${savedItems.length} saved properties`;

    if (savedItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">💔</div>
                <h3 class="empty-title">No saved accommodations yet</h3>
                <p class="empty-desc">Click the heart icon on any room or PG listing to save it here for quick comparison.</p>
                <button class="btn-primary" onclick="switchTab('browse')">Browse Properties</button>
            </div>
        `;
        return;
    }

    container.innerHTML = savedItems.map((item) => createCardHTML(item)).join("");
}

function createCardHTML(item) {
    const id = getPropId(item);
    const isFav = savedPropertyIds.has(id);
    const detailsUrl = `property-details.html?id=${encodeURIComponent(id)}`;
    return `
        <div class="property-card" id="prop-${id}">
            <div class="card-image-wrap">
                <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy">
                <span class="badge-type">${item.type}</span>
                <span class="badge-verified">✓ Verified</span>
                <span class="badge-rating">⭐ ${item.rating || 4.8} <span>(${item.reviewsCount || 25})</span></span>
                <button class="btn-fav ${isFav ? "active" : ""}" onclick="toggleSave('${id}')" title="${isFav ? "Remove from saved" : "Save listing"}">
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
                    <a href="${detailsUrl}" class="btn-card-outline btn-card-link">Details</a>
                    <button class="btn-card-primary" onclick="openScheduleModal('${id}')">Book Visit</button>
                </div>
            </div>
        </div>
    `;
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
    saveFavoritesToStorage();
    updateSavedBadge();
    renderListings();

    if (document.getElementById("tab-saved").classList.contains("active")) {
        renderSavedListings();
    }
}

function updateSavedBadge() {
    const badge = document.getElementById("savedCountBadge");
    if (badge) badge.innerText = savedPropertyIds.size;
}

function saveFavoritesToStorage() {
    localStorage.setItem("rentease_saved_props", JSON.stringify([...savedPropertyIds]));
}

function loadSavedFavorites() {
    try {
        const stored = localStorage.getItem("rentease_saved_props");
        if (stored) {
            savedPropertyIds = new Set(JSON.parse(stored).map(String));
        }
    } catch (e) {
        console.error("Error reading favorites from localStorage", e);
    }
    updateSavedBadge();
}

function openDetailsModal(id) {
    const allProps =
        allDashboardProps.length > 0 ? allDashboardProps : window.getLocalPropertiesList();
    const property = allProps.find((p) => getPropId(p) === String(id));
    if (!property) return;
    currentModalProperty = property;

    document.getElementById("modalImg").src = property.image;
    document.getElementById("modalTitle").innerText = property.title;
    document.getElementById("modalLocation").innerText = `📍 ${property.location}`;
    document.getElementById("modalPrice").innerText = `₹${Number(property.price).toLocaleString("en-IN")} / mo`;
    document.getElementById("modalDeposit").innerText = `Deposit: ${property.deposit}`;
    document.getElementById("modalDesc").innerText = property.description;
    document.getElementById("modalType").innerText = property.type;

    const galleryContainer = document.getElementById("modalGalleryThumbs");
    if (galleryContainer) {
        const photos = property.gallery && property.gallery.length > 0 ? property.gallery : [property.image];
        galleryContainer.innerHTML = photos
            .map(
                (imgUrl, i) => `
                <img src="${imgUrl}" alt="Preview ${i + 1}" class="modal-gallery-thumb ${imgUrl === property.image ? "active" : ""}" onclick="selectModalImage(this, '${imgUrl}')">
            `
            )
            .join("");
    }

    const hostNameEl = document.getElementById("modalHostName");
    if (hostNameEl) hostNameEl.innerText = property.hostName || "Verified Host";

    const whatsappBtn = document.getElementById("modalWhatsAppBtn");
    if (whatsappBtn) {
        const msg = encodeURIComponent(
            `Hi, I found your listing "${property.title}" on RentEase and would like more details.`
        );
        whatsappBtn.href = `https://wa.me/919876543210?text=${msg}`;
    }

    const callBtn = document.getElementById("modalCallBtn");
    if (callBtn) {
        callBtn.href = "tel:+919876543210";
    }

    document.getElementById("propertyModal").classList.add("active");
}

function selectModalImage(thumbEl, src) {
    document.getElementById("modalImg").src = src;
    document.querySelectorAll(".modal-gallery-thumb").forEach((t) => t.classList.remove("active"));
    thumbEl.classList.add("active");
}

function openScheduleModal(id) {
    openDetailsModal(id);
    setTimeout(() => {
        const modalBox = document.querySelector(".modal-box");
        if (modalBox) modalBox.scrollTo({ top: modalBox.scrollHeight, behavior: "smooth" });
    }, 100);
}

function closeModal() {
    document.getElementById("propertyModal").classList.remove("active");
    currentModalProperty = null;
}

function closeModalOnOutside(e) {
    if (e.target.id === "propertyModal") {
        closeModal();
    }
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
            const res = await fetch("/api/visits", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(visitRecord)
            });
            if (res.ok) {
                const payload = await res.json();
                if (payload.visit) {
                    visitRecord._id = payload.visit._id;
                }
            }
        } catch (err) {
            // Fall back to localStorage
        }
    }

    try {
        const visits = JSON.parse(localStorage.getItem("rentease_visits") || "[]");
        visits.unshift(visitRecord);
        localStorage.setItem("rentease_visits", JSON.stringify(visits));
    } catch (err) {
        // Ignore storage errors
    }

    scheduledVisitsCache.unshift(visitRecord);
    updateVisitsBadge();
    closeModal();
    showToast(
        `Visit booked for ${propTitle} on ${date} (${slot})! Check your Visits tab for details.`,
        true
    );
}

async function loadScheduledVisits() {
    let localVisits = [];
    try {
        localVisits = JSON.parse(localStorage.getItem("rentease_visits") || "[]");
    } catch (e) {
        localVisits = [];
    }

    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/visits");
            if (res.ok) {
                const payload = await res.json();
                if (Array.isArray(payload.visits)) {
                    const serverIds = new Set(payload.visits.map((v) => String(v._id)));
                    const extraLocal = localVisits.filter((v) => !v._id || !serverIds.has(String(v._id)));
                    scheduledVisitsCache = [...payload.visits, ...extraLocal];
                    updateVisitsBadge();
                    return;
                }
            }
        } catch (err) {
            // Fall back to local visits
        }
    }

    scheduledVisitsCache = localVisits;
    updateVisitsBadge();
}

function updateVisitsBadge() {
    const badge = document.getElementById("visitsCountBadge");
    if (badge) badge.innerText = scheduledVisitsCache.length;
}

function renderScheduledVisits() {
    const container = document.getElementById("visitsContainer");
    const countEl = document.getElementById("visitsCountText");
    if (!container) return;

    if (countEl) {
        countEl.innerText = `${scheduledVisitsCache.length} scheduled visits`;
    }

    if (scheduledVisitsCache.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <h3 class="empty-title">No visits scheduled yet</h3>
                <p class="empty-desc">Click "Book Visit" on any property card or details page to schedule a free visit.</p>
                <button class="btn-primary" onclick="switchTab('browse')">Explore Properties</button>
            </div>
        `;
        return;
    }

    container.innerHTML = scheduledVisitsCache
        .map((visit, index) => {
            const visitId = visit._id || "";
            const detailsUrl = `property-details.html?id=${encodeURIComponent(visit.propertyId || "1")}`;
            return `
                <div class="visit-card">
                    <div class="visit-card-top">
                        <h3>${visit.propertyTitle}</h3>
                        <span class="visit-status-pill">${visit.status || "Scheduled"}</span>
                    </div>
                    <div class="visit-meta">
                        <div>📆 <strong>Date:</strong> ${visit.visitDate}</div>
                        <div>⏰ <strong>Slot:</strong> ${visit.timeSlot}</div>
                        ${visit.visitorName ? `<div>👤 <strong>Visitor:</strong> ${visit.visitorName}</div>` : ""}
                    </div>
                    <div class="visit-card-actions">
                        <a href="${detailsUrl}" class="btn-card-outline btn-card-link">View Property</a>
                        <button type="button" class="btn-cancel-visit" onclick="cancelVisit('${visitId}', ${index})">Cancel Visit</button>
                    </div>
                </div>
            `;
        })
        .join("");
}

async function cancelVisit(visitId, index) {
    if (visitId && window.location.protocol !== "file:") {
        try {
            await fetch(`/api/visits/${encodeURIComponent(visitId)}`, { method: "DELETE" });
        } catch (err) {
            // Continue local removal
        }
    }

    const removed = scheduledVisitsCache.splice(index, 1)[0];
    try {
        const localVisits = JSON.parse(localStorage.getItem("rentease_visits") || "[]");
        const filtered = localVisits.filter((v) => {
            if (visitId && v._id) return String(v._id) !== String(visitId);
            if (removed) {
                return !(
                    v.propertyTitle === removed.propertyTitle &&
                    v.visitDate === removed.visitDate &&
                    v.timeSlot === removed.timeSlot
                );
            }
            return true;
        });
        localStorage.setItem("rentease_visits", JSON.stringify(filtered));
    } catch (e) {
        // Ignore storage errors
    }

    updateVisitsBadge();
    renderScheduledVisits();
    showToast("Visit appointment cancelled");
}

function selectAvatar(el, src) {
    document.querySelectorAll(".avatar-option").forEach((opt) => opt.classList.remove("selected"));
    el.classList.add("selected");
    document.getElementById("profileCurrentAvatar").src = src;
}

async function saveProfile(e) {
    e.preventDefault();
    const fullName = document.getElementById("profFullName").value.trim();
    const email = document.getElementById("profEmail").value.trim();
    const phone = document.getElementById("profPhone").value.trim();
    const role = document.getElementById("profRole").value;
    const pref = document.getElementById("profPref").value;
    const budget = document.getElementById("profBudget").value;
    const city = document.getElementById("profCity").value.trim();
    const bio = document.getElementById("profBio").value.trim();
    const avatar = document.getElementById("profileCurrentAvatar").src;

    const profile = { fullName, email, phone, role, pref, budget, city, bio, avatar };
    localStorage.setItem("rentease_user_profile", JSON.stringify(profile));

    if (window.location.protocol !== "file:" && email) {
        try {
            await fetch("/api/auth/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profile)
            });
        } catch (err) {
            // Keep local profile saved
        }
    }

    updateUIFromProfile(profile);
    showToast("Profile updated successfully! 🎉", true);
}

function updateUIFromProfile(profile) {
    const firstName =
        profile.fullName && profile.fullName.trim() ? profile.fullName.trim().split(" ")[0] : "Alex";
    document.getElementById("navUserName").innerText = profile.fullName || "Alex Sharma";
    document.getElementById("navUserStatus").innerText = profile.role || "Verified Tenant";
    const avatarUrl =
        profile.avatar ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";
    document.getElementById("navAvatarImg").src = avatarUrl;
    document.getElementById("heroGreeting").innerText = `Welcome back, ${firstName}! 👋`;
}

function applyProfileToForm(profile) {
    document.getElementById("profFullName").value = profile.fullName || "Alex Sharma";
    document.getElementById("profEmail").value = profile.email || "alex.sharma@example.com";
    document.getElementById("profPhone").value = profile.phone || "+91 98765 43210";
    document.getElementById("profRole").value = profile.role || "Working Professional";
    document.getElementById("profPref").value = profile.pref || "Single Private Room";
    document.getElementById("profBudget").value = profile.budget || "₹8,000 - ₹12,000";
    document.getElementById("profCity").value = profile.city || "Bengaluru";
    document.getElementById("profBio").value = profile.bio || "";
    if (profile.avatar) {
        document.getElementById("profileCurrentAvatar").src = profile.avatar;
    }
    updateUIFromProfile(profile);
}

async function loadUserProfile() {
    let profile = null;
    try {
        const stored = localStorage.getItem("rentease_user_profile");
        if (stored) profile = JSON.parse(stored);
    } catch (e) {
        console.error("Error reading profile from localStorage", e);
    }

    const activeUser = typeof window.getActiveUser === "function" ? window.getActiveUser() : null;
    const lookupEmail = (activeUser && activeUser.email) || (profile && profile.email);

    if (window.location.protocol !== "file:" && lookupEmail) {
        try {
            const res = await fetch(`/api/auth/profile?email=${encodeURIComponent(lookupEmail)}`);
            if (res.ok) {
                const payload = await res.json();
                if (payload.profile) {
                    profile = { ...(profile || {}), ...payload.profile };
                    localStorage.setItem("rentease_user_profile", JSON.stringify(profile));
                }
            }
        } catch (err) {
            // Use local profile
        }
    }

    if (profile) {
        applyProfileToForm(profile);
    }
}

function resetProfileForm() {
    loadUserProfile();
    showToast("Reset form to saved profile data");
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

function logoutUser() {
    try {
        localStorage.removeItem("rentease_active_user");
    } catch (e) {
        // Ignore storage errors
    }
    window.location.href = "signin.html?logout=true";
}
