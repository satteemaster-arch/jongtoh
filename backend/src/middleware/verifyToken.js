// feat: JWT bearer-token verification middleware
const jwt = require('jsonwebtoken');

/**
 * Verifies the Authorization: Bearer <token> header.
 * On success, attaches the decoded payload ({ userId, email }) to req.user.
 * Rejects with 401 rather than forwarding to the error handler so auth errors
 * are never accidentally swallowed by a catch-all 500 response.
 */
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Missing or malformed Authorization header' });
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    // Do not leak whether the token is expired vs invalid
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = verifyToken;
