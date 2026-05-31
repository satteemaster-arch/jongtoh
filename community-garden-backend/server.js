// chore: app entry point — wire middleware, routes, and error handler
require('dotenv').config();

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Global middleware ──────────────────────────────────────────────────────────
app.use(express.json());

// ── Routes (placeholder, will be wired on Day 2-3) ────────────────────────────
// TODO: Wire authRoutes, gardenRoutes, pickupRoutes, bookingRoutes

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));

// ── 404 fallback ──────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Global error handler (will be added on Day 2) ────────────────────────────
// TODO: Wire errorHandler middleware

app.listen(PORT, () => {
  console.log(`[Community Garden] Server running on http://localhost:${PORT}`);
});

module.exports = app;
