// chore: app entry point — wire middleware, routes, and error handler
require('dotenv').config();

const express     = require('express');
const authRoutes  = require('./src/routes/authRoutes');
const tableRoutes = require('./src/routes/tableRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const errorHandler  = require('./src/middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Global middleware ──────────────────────────────────────────────────────────
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api',      tableRoutes);
app.use('/api',      bookingRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));

// ── 404 fallback ──────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Global error handler (must be last) ───────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[TableNow] Server running on http://localhost:${PORT}`);
});

module.exports = app;
