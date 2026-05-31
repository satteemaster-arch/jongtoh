# Community Garden Share Backend

Fresh produce marketplace with expiry dates and pickup window scheduling.

## Features

- **User Authentication:** Farmers & Buyers with JWT
- **Product Catalog:** Dynamic listings with best-before dates
- **Automatic Filtering:** Expired products auto-excluded from listings
- **Pickup Windows:** Location-based time slots for product pickup
- **Booking System:** Reserve produce with confirmation workflow
- **Status Tracking:** Bookings tracked from pending → confirmed → picked_up → completed

## Architecture

- **Framework:** Node.js + Express.js
- **Database:** SQLite with better-sqlite3
- **Authentication:** JWT + bcrypt hashing
- **Pattern:** Controller-Route-Service (separation of concerns)

## Quick Start

```bash
npm install
cp .env.example .env
npm start
# Server runs on http://localhost:3001
```

## Team Roles

- **Backend Lead Architect:** Service layer, SQL schema, .env security, Go-Live audit
- **Integration Engineer:** API/State, fetch() logic, JWT handling, localStorage

## API Documentation

See `/docs/API.md` for full endpoint documentation.

## Database Schema

- `users` — farmers & buyers
- `products` — produce listings with expiry dates
- `pickup_windows` — location-based time slots
- `bookings` — orders & reservations
- `booking_status_log` — audit trail

## Security

- All passwords hashed with bcrypt (saltRounds=10)
- JWT tokens expire in 24h
- Parameterized SQL queries (prevent injection)
- Server-side validation on all inputs
- Secrets in .env (never committed)

## Development Status

**Day 1 (May 31):** ✅ Foundation & Structure  
**Day 2 (Jun 1):** 🟡 Service Layer  
**Day 3 (Jun 2):** 🔴 Routes & Testing
