// chore: initialise SQLite connection, enforce foreign keys, seed default tables
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db;

/**
 * Returns the singleton database connection.
 * On first call: applies schema.sql and seeds demo tables if the tables table is empty.
 * WAL mode is used for better concurrent read performance.
 */
function getDatabase() {
  if (db) return db;

  const dbPath = process.env.DB_PATH || './database.db';
  db = new Database(dbPath);

  // Enforce referential integrity and use Write-Ahead Logging
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM tables').get();
  if (count === 0) _seedTables(db);

  return db;
}

/**
 * Seeds a realistic set of restaurant tables so the app works out of the box.
 * @param {import('better-sqlite3').Database} db
 */
function _seedTables(db) {
  const insert = db.prepare('INSERT INTO tables (table_number, capacity) VALUES (?, ?)');
  const seed = db.transaction(() => {
    [
      ['T1', 2], ['T2', 2],
      ['T3', 4], ['T4', 4], ['T5', 4],
      ['T6', 6], ['T7', 6],
    ].forEach(([num, cap]) => insert.run(num, cap));
  });
  seed();
}

module.exports = { getDatabase };
