# Wayfare: Travel Planning & Booking Platform (Project 7)
Full-stack app: React (Vite) + Express 5 + MongoDB (Mongoose) + JWT + bcrypt.
Roles: **Admin**, **Traveller**, **Travel Partner (provider)**. Payment is simulated (no card data collected).

## Setup
1. Start MongoDB locally (or use MongoDB Atlas).
2. `cd server && cp .env.example .env` (edit `MONGO_URI`, `JWT_SECRET`) then `npm install && npm run seed && npm run dev`
3. `cd client && npm install && npm run dev` and open http://localhost:5173 (Vite proxies `/api` to port 5000).

Environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`. Never commit `.env`.

## Demo accounts (password `Password@123`)
admin@travel.test, provider@travel.test, traveller@travel.test

## Workflow to demo
Admin adds destination, provider adds package, traveller registers, explores, creates a trip and itinerary, books a package with mock payment, provider confirms, provider marks completed, traveller reviews.

## API
Auth: POST /api/auth/register | login, GET/PUT /api/auth/me, POST /api/auth/save/:destId
Destinations: GET / , GET /:id, POST, PUT /:id, DELETE /:id (admin write)
Packages: GET /, GET /mine, GET /:id, POST, PUT /:id, DELETE /:id (provider owner or admin)
Trips: CRUD /api/trips, POST /:id/items, PUT|DELETE /:id/items/:itemId, PUT /:id/reorder (traveller)
Bookings: POST /, GET /mine | /provider | / (admin), GET /:id, POST /:id/pay, PATCH /:id/cancel, PATCH /:id/status
Reviews: GET /package/:id, POST / (only after a completed booking)
Admin: GET /stats, GET /users, PATCH /users/:id

## Data models
User, Destination, Package, Trip, ItineraryItem, Booking, Review (see `server/models/index.js`).
