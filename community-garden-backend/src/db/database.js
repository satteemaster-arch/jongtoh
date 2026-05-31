// chore: initialise SQLite connection, enforce foreign keys, seed test data
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db;

/**
 * Returns the singleton database connection.
 * On first call: applies schema.sql and seeds demo data if empty.
 * WAL mode is used for better concurrent read performance.
 */
function getDatabase() {
  if (db) return db;

  const dbPath = process.env.DB_PATH || './garden.db';
  db = new Database(dbPath);

  // Enforce referential integrity and use Write-Ahead Logging
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  // Seed only if users table is empty
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (count === 0) _seedData(db);

  return db;
}

/**
 * Seeds realistic test data: farmers, products, pickup windows, sample bookings
 * @param {import('better-sqlite3').Database} db
 */
function _seedData(db) {
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, user_type, location, phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertProduct = db.prepare(`
    INSERT INTO products (seller_id, name, description, category, quantity, price_per_unit, unit, best_before_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPickupWindow = db.prepare(`
    INSERT INTO pickup_windows (location, day_of_week, start_time, end_time, max_capacity, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seed = db.transaction(() => {
    // Farmers
    const farmer1Id = insertUser.run(
      'Alice Greens',
      'alice@garden.local',
      '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/KFm', // password: "garden123"
      'farmer',
      'Community Garden Plot A',
      '555-0001'
    ).lastInsertRowid;

    const farmer2Id = insertUser.run(
      'Bob Honey',
      'bob@garden.local',
      '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/KFm',
      'farmer',
      'Bee Farm North',
      '555-0002'
    ).lastInsertRowid;

    // Buyers
    insertUser.run(
      'Carol Shopper',
      'carol@buyer.local',
      '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/KFm',
      'buyer',
      'Downtown',
      '555-0003'
    );

    insertUser.run(
      'David Organic',
      'david@buyer.local',
      '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/KFm',
      'buyer',
      'Suburb East',
      '555-0004'
    );

    // Products from farmer1 (Alice)
    insertProduct.run(
      farmer1Id,
      'Organic Tomatoes',
      'Fresh heirloom tomatoes, picked fresh daily',
      'vegetables',
      15,
      3.50,
      'kg',
      '2026-06-05'
    );

    insertProduct.run(
      farmer1Id,
      'Basil (Fresh)',
      'Sweet Italian basil, aromatic and green',
      'herbs',
      8,
      2.00,
      'bunch',
      '2026-06-03'
    );

    insertProduct.run(
      farmer1Id,
      'Strawberries',
      'Sweet, juicy strawberries',
      'fruits',
      20,
      4.50,
      'kg',
      '2026-06-02' // expires soon
    );

    // Products from farmer2 (Bob)
    insertProduct.run(
      farmer2Id,
      'Raw Honey',
      'Pure, unfiltered wildflower honey from local bees',
      'honey',
      10,
      12.00,
      'jar',
      '2027-06-01'
    );

    insertProduct.run(
      farmer2Id,
      'Fresh Eggs (Brown)',
      'Free-range eggs from happy hens',
      'eggs',
      30,
      5.00,
      'dozen',
      '2026-06-07'
    );

    // Pickup Windows (locations & times)
    insertPickupWindow.run(
      'Community Garden Plot A',
      'Saturday',
      '10:00',
      '12:00',
      20,
      'Main pickup point, covered area'
    );

    insertPickupWindow.run(
      'Community Garden Plot A',
      'Wednesday',
      '17:00',
      '19:00',
      20,
      'Evening pickup for working folks'
    );

    insertPickupWindow.run(
      'Downtown Market',
      'Saturday',
      '09:00',
      '11:00',
      15,
      'Farmers market - downtown square'
    );

    insertPickupWindow.run(
      'Bee Farm North',
      'Sunday',
      '11:00',
      '13:00',
      10,
      'Honey and eggs only'
    );
  });

  seed();
  console.log('[Community Garden] ✅ Test data seeded successfully');
}

module.exports = { getDatabase };
