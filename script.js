// =========================
// 1. DARK MODE (THEME TOGGLE)
// =========================

const THEME_STORAGE_KEY = "rentease_theme";
const ACTIVE_USER_KEY = "rentease_active_user";

function getPreferredTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark" || savedTheme === "light") {
            return savedTheme;
        }
    } catch (e) {
        // Ignore storage access errors
    }

    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
    }
    return "light";
}

function updateThemeToggleButtons(isDark) {
    const buttons = document.querySelectorAll(
        "#theme-toggle, #themeToggleBtn, .theme-toggle, .theme-toggle-btn"
    );
    buttons.forEach((btn) => {
        btn.textContent = isDark ? "☀️" : "🌙";
        btn.setAttribute("aria-pressed", String(isDark));
        btn.setAttribute("title", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
    });
}

function applyTheme(theme, persist = true) {
    const isDark = theme === "dark";

    if (document.body) {
        document.body.classList.toggle("dark-theme", isDark);
        document.body.classList.toggle("dark-mode", isDark);
    }
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

    updateThemeToggleButtons(isDark);

    if (persist) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
        } catch (e) {
            // Ignore storage write errors
        }
    }
}

function toggleTheme() {
    const currentlyDark =
        document.body.classList.contains("dark-theme") ||
        document.body.classList.contains("dark-mode");
    const nextTheme = currentlyDark ? "light" : "dark";
    applyTheme(nextTheme, true);

    if (typeof window.showToast === "function") {
        window.showToast(nextTheme === "dark" ? "Switched to Dark Mode 🌙" : "Switched to Light Mode ☀️");
    }
}

function loadTheme() {
    applyTheme(getPreferredTheme(), false);
}

function initThemeToggle() {
    loadTheme();

    const toggleButtons = document.querySelectorAll(
        "#theme-toggle, #themeToggleBtn, .theme-toggle, .theme-toggle-btn"
    );
    toggleButtons.forEach((btn) => {
        if (!btn.hasAttribute("onclick") && !btn.dataset.themeBound) {
            btn.addEventListener("click", toggleTheme);
            btn.dataset.themeBound = "true";
        }
    });

    if (window.matchMedia) {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleSystemThemeChange = (event) => {
            try {
                if (!localStorage.getItem(THEME_STORAGE_KEY)) {
                    applyTheme(event.matches ? "dark" : "light", false);
                }
            } catch (e) {
                applyTheme(event.matches ? "dark" : "light", false);
            }
        };
        if (typeof mediaQuery.addEventListener === "function") {
            mediaQuery.addEventListener("change", handleSystemThemeChange);
        }
    }

    window.addEventListener("storage", (event) => {
        if (event.key === THEME_STORAGE_KEY && (event.newValue === "dark" || event.newValue === "light")) {
            applyTheme(event.newValue, false);
        }
        if (event.key === ACTIVE_USER_KEY) {
            updateAuthNavbar();
        }
    });
}

// =========================
// 2. SEARCH FUNCTIONALITY
// =========================

function handleHomeSearch(event) {
    if (event) event.preventDefault();

    const input = document.getElementById("heroSearchInput");
    const categorySelect = document.getElementById("heroCategorySelect");
    const query = input ? input.value.trim() : "";
    const selectedCategory = categorySelect ? categorySelect.value.trim() : "";

    const params = new URLSearchParams();
    if (query) {
        params.set("search", query);
    }

    if (selectedCategory) {
        params.set("category", selectedCategory);
    } else if (query) {
        const lower = query.toLowerCase();
        if (lower === "car" || lower === "cars") {
            params.set("category", "cars");
        } else if (lower === "bike" || lower === "bikes" || lower === "scooter") {
            params.set("category", "bikes");
        }
    }

    const qs = params.toString();
    window.location.href = qs ? `property-list.html?${qs}` : "property-list.html";
}

function initHomeSearch() {
    const searchForm = document.getElementById("heroSearchForm");
    const searchBtn = document.getElementById("heroSearchBtn");
    const searchInput = document.getElementById("heroSearchInput");

    if (searchForm) {
        searchForm.addEventListener("submit", handleHomeSearch);
    } else if (searchBtn) {
        searchBtn.addEventListener("click", handleHomeSearch);
    }

    if (searchInput) {
        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter" && !searchForm) {
                handleHomeSearch(event);
            }
        });
    }
}

// =========================
// 3. PROPERTY CATEGORY SELECTION
// =========================

function navigateToCategory(category) {
    if (!category) {
        window.location.href = "property-list.html";
        return;
    }
    try {
        localStorage.setItem("rentease_selected_category", category);
    } catch (e) {
        // Ignore storage errors
    }
    window.location.href = `property-list.html?category=${encodeURIComponent(category)}`;
}

function initCategorySelection() {
    const cards = document.querySelectorAll(".category-card[data-category]");
    cards.forEach((card) => {
        const category = card.getAttribute("data-category");

        card.addEventListener("click", (event) => {
            // Let direct anchor clicks navigate naturally if they already have href
            if (event.target && event.target.closest("a")) return;
            navigateToCategory(category);
        });

        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                navigateToCategory(category);
            }
        });
    });
}

// =========================
// 4. LOGIN / SIGNUP NAVIGATION
// =========================

function getActiveUser() {
    try {
        const raw = localStorage.getItem(ACTIVE_USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function logoutFromApp(redirectUrl = "signin.html?logout=true") {
    try {
        localStorage.removeItem(ACTIVE_USER_KEY);
    } catch (e) {
        // Ignore storage errors
    }
    updateAuthNavbar();
    if (redirectUrl) {
        window.location.href = redirectUrl;
    }
}

function updateAuthNavbar() {
    const guestGroup = document.getElementById("navGuestActions");
    const userGroup = document.getElementById("navUserActions");
    const greetingEl = document.getElementById("navUserGreeting");

    if (!guestGroup || !userGroup) return;

    const activeUser = getActiveUser();
    if (activeUser && (activeUser.name || activeUser.email)) {
        guestGroup.hidden = true;
        userGroup.hidden = false;
        const displayName = (activeUser.name || activeUser.email.split("@")[0]).split(" ")[0];
        if (greetingEl) {
            greetingEl.textContent = `👤 ${displayName}`;
            greetingEl.title = `Signed in as ${activeUser.email || displayName}`;
        }
    } else {
        guestGroup.hidden = false;
        userGroup.hidden = true;
    }
}

function initAuthNavigation() {
    updateAuthNavbar();

    const logoutBtn = document.getElementById("navLogoutBtn");
    if (logoutBtn && !logoutBtn.dataset.logoutBound) {
        logoutBtn.addEventListener("click", () => logoutFromApp("signin.html?logout=true"));
        logoutBtn.dataset.logoutBound = "true";
    }
}

// =========================
// 5. NEWSLETTER FORM
// =========================

function initNewsletterForm() {
    const form = document.getElementById("newsletterForm");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const emailInput = document.getElementById("newsletterEmail");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email) return;

        try {
            const subs = JSON.parse(localStorage.getItem("rentease_newsletter") || "[]");
            if (!subs.includes(email)) {
                subs.push(email);
                localStorage.setItem("rentease_newsletter", JSON.stringify(subs));
            }
        } catch (e) {
            // Ignore storage errors
        }

        alert(`Thank you for subscribing to RentEase updates (${email})!`);
        form.reset();
    });
}

async function initHomeFeaturedGrid() {
    const grid = document.getElementById("homeFeaturedGrid");
    if (!grid || typeof window.fetchPropertiesFromServerOrLocal !== "function") return;

    const allProps = await window.fetchPropertiesFromServerOrLocal();
    const rooms = allProps.filter((p) => (p.category || "rooms") === "rooms").slice(0, 2);
    const cars = allProps.filter((p) => p.category === "cars").slice(0, 1);
    const bikes = allProps.filter((p) => p.category === "bikes").slice(0, 1);
    const featured = [...rooms, ...cars, ...bikes];

    const items = featured.length >= 4 ? featured : allProps.slice(0, 4);

    grid.innerHTML = items
        .map((item) => {
            const id = encodeURIComponent(String(item.id || item._id));
            return `
                <a href="property-details.html?id=${id}" class="home-prop-card">
                    <div class="home-prop-img-wrap">
                        <img src="${item.image}" alt="${item.title}" loading="lazy">
                        <span class="home-prop-badge">${item.type}</span>
                        <span class="home-prop-rating">⭐ ${item.rating || 4.8}</span>
                    </div>
                    <div class="home-prop-body">
                        <div class="home-prop-price">₹${Number(item.price).toLocaleString("en-IN")} <span>/ ${item.priceUnit || "month"}</span></div>
                        <div class="home-prop-title">${item.title}</div>
                        <div class="home-prop-loc">📍 ${item.location}</div>
                        <div class="home-prop-cta">View Details →</div>
                    </div>
                </a>
            `;
        })
        .join("");
}

function initApp() {
    initThemeToggle();
    initHomeSearch();
    initCategorySelection();
    initAuthNavigation();
    initNewsletterForm();
    initHomeFeaturedGrid();
}

window.applyTheme = applyTheme;
window.loadTheme = loadTheme;
window.toggleTheme = toggleTheme;
window.getActiveUser = getActiveUser;
window.logoutFromApp = logoutFromApp;
window.navigateToCategory = navigateToCategory;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}
