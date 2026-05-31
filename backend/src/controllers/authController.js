// feat: auth controller — input validation then delegate to authService
const authService = require('../services/authService');

/**
 * POST /api/auth/register
 * Validates shape of request body before handing off to the service layer.
 * Normalises email to lowercase so duplicate checks are case-insensitive.
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'name is required' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'A valid email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    const user = await authService.register(name.trim(), email.trim().toLowerCase(), password);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 * Returns a JWT on success. Deliberately gives the same vague error for both
 * "user not found" and "wrong password" (handled in the service layer).
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    const result = await authService.login(email.trim().toLowerCase(), password);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
