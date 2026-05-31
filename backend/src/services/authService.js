// feat: authentication — register, login, JWT issuance
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getDatabase } = require('../db/database');

const SALT_ROUNDS = 10;

/**
 * Creates a new user account.
 * Password is hashed with bcrypt before storage — plaintext never touches the DB.
 *
 * @param {string} name    - Display name
 * @param {string} email   - Must be unique; already lowercased by the controller
 * @param {string} password - Plaintext; minimum length enforced by the controller
 * @returns {{ id: number, name: string, email: string }}
 * @throws {Error} 409 if the email is already registered
 */
async function register(name, email, password) {
  const db = getDatabase();

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(name, email, password_hash);

  return { id: lastInsertRowid, name, email };
}

/**
 * Validates credentials and returns a signed JWT.
 * Both "user not found" and "wrong password" return the same 401 to
 * prevent user-enumeration via error messages.
 *
 * @param {string} email
 * @param {string} password - Plaintext to compare against the stored hash
 * @returns {{ token: string, user: { id: number, name: string, email: string } }}
 * @throws {Error} 401 if credentials are invalid
 */
async function login(email, password) {
  const db = getDatabase();

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  // Run bcrypt.compare even when user is not found (dummy hash) to prevent
  // timing-based user enumeration attacks
  const DUMMY_HASH = '$2b$10$invalidhashpadding000000000000000000000000000000000000';
  const match = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

  if (!user || !match) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

module.exports = { register, login };
