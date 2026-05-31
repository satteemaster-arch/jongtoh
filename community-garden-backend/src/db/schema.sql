PRAGMA foreign_keys = ON;

-- ── USERS Table ────────────────────────────────────────────────────────────
-- Stores both farmers (sellers) and buyers
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  user_type     TEXT    NOT NULL DEFAULT 'buyer'
                        CHECK(user_type IN ('farmer', 'buyer')),
  location      TEXT    NOT NULL,
  phone         TEXT,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── PRODUCTS Table ────────────────────────────────────────────────────────
-- Fresh produce from farmers with expiry dates
CREATE TABLE IF NOT EXISTS products (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  seller_id        INTEGER NOT NULL,
  name             TEXT    NOT NULL,
  description      TEXT,
  category         TEXT    NOT NULL
                           CHECK(category IN ('vegetables', 'fruits', 'herbs', 'honey', 'eggs', 'dairy', 'other')),
  quantity         INTEGER NOT NULL CHECK(quantity >= 0),
  price_per_unit   REAL    NOT NULL,
  unit             TEXT    DEFAULT 'kg',
  best_before_date TEXT    NOT NULL,
  image_url        TEXT,
  is_active        INTEGER DEFAULT 1,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES users(id)
);

-- ── PICKUP_WINDOWS Table ──────────────────────────────────────────────────
-- Pre-defined time slots for product pickup at specific locations
CREATE TABLE IF NOT EXISTS pickup_windows (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  location        TEXT    NOT NULL,
  day_of_week     TEXT    NOT NULL
                          CHECK(day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  start_time      TEXT    NOT NULL,
  end_time        TEXT    NOT NULL,
  max_capacity    INTEGER NOT NULL,
  description     TEXT,
  is_active       INTEGER DEFAULT 1,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── BOOKINGS Table ────────────────────────────────────────────────────────
-- Orders/reservations with status tracking
CREATE TABLE IF NOT EXISTS bookings (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  buyer_id            INTEGER NOT NULL,
  product_id          INTEGER NOT NULL,
  pickup_window_id    INTEGER NOT NULL,
  quantity            REAL    NOT NULL CHECK(quantity > 0),
  total_price         REAL    NOT NULL,
  status              TEXT    NOT NULL DEFAULT 'pending'
                              CHECK(status IN ('pending', 'confirmed', 'picked_up', 'cancelled', 'completed')),
  notes               TEXT,
  created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
  confirmed_at        DATETIME,
  picked_up_at        DATETIME,
  completed_at        DATETIME,
  FOREIGN KEY (buyer_id)         REFERENCES users(id),
  FOREIGN KEY (product_id)       REFERENCES products(id),
  FOREIGN KEY (pickup_window_id) REFERENCES pickup_windows(id)
);

-- ── BOOKING_STATUS_LOG Table ────────────────────────────────────────────
-- Audit trail of booking status changes
CREATE TABLE IF NOT EXISTS booking_status_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL,
  old_status TEXT,
  new_status TEXT    NOT NULL,
  changed_by INTEGER,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (changed_by) REFERENCES users(id)
);

-- ── Indexes for performance ──────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_best_before ON products(best_before_date);
CREATE INDEX IF NOT EXISTS idx_bookings_buyer_id ON bookings(buyer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_product_id ON bookings(product_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_pickup_windows_location ON pickup_windows(location);
