# RentEase — Full-Stack Rental Platform

RentEase is a rental marketplace for **Rooms, PGs, 1BHK Flats, Cars, and Bikes** built with modular HTML, CSS, and JavaScript on the frontend and a **Node.js + Express + MongoDB** backend.

## Project Structure

### Frontend (Separate HTML, CSS, JS)
- **Home Page**: `login.html` (+ `index.html` redirect) · `style.css` · `login.css` · `script.js`
- **Auth Pages**:
  - `signin.html` · `signin.css` · `signin.js`
  - `signup.html` · `signup.css` · `signup.js`
- **Property Listing Page**: `property-list.html` · `property-list.css` · `property-list.js` (+ `list-property.html` / `list-property.js`)
- **Property Details Page**: `property-details.html` · `property-details.css` · `property-details.js`
- **Tenant Dashboard**: `dashboard.html` · `dashboard.css` · `dashboard.js`
- **Shared Seed/Fallback Data**: `properties-data.js`

### Backend (Node.js + Express + MongoDB)
- `server.js` — Express server serving static frontend files and `/api/*` endpoints
- `config/db.js` — MongoDB connection (`mongodb://127.0.0.1:27017/rentEase`)
- `seed.js` — Seeds default verified properties (`Rooms & PGs`, `Cars`, `Bikes`)
- `models/` — `User.js`, `Property.js`, `Visit.js`
- `routes/` — `auth.js`, `properties.js`, `visits.js`

## Features Implemented
1. **Dark Mode**: Persistent (`localStorage` key `rentease_theme`), OS `prefers-color-scheme` detection, multi-tab sync across all pages.
2. **Search Functionality**: Home hero search redirects to `property-list.html?search=...` with live client/API filtering.
3. **Property Category Selection**: Explore Rooms & PGs, Cars, and Bikes directly from Home (`?category=rooms|cars|bikes`).
4. **Login / Signup Navigation**: Auth flows with OTP verification, dynamic navbar state, and backend MongoDB user storage.
5. **Property Listing Page**: Multi-filter search (type, budget, amenities, sort), favorites, and `+ List Property` modal (`POST /api/properties`).
6. **Property Details Page**: Gallery thumbnails, full specs, amenities, direct WhatsApp/Call host contact, similar rentals, and visit scheduling (`POST /api/visits`).
7. **Tenant Dashboard**: Browse rentals, Saved favorites, Scheduled Visits management, and Edit Profile (`GET`/`PUT /api/auth/profile`).

## Getting Started

1. Ensure MongoDB is running locally on `127.0.0.1:27017`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Seed default listings manually:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open `http://localhost:5050` in your browser.
