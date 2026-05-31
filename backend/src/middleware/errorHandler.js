// feat: global error handler — never exposes stack traces to clients
/**
 * Express 4-arg error middleware, must be registered last.
 * Services attach a .statusCode to thrown errors so we can return the right
 * HTTP status without leaking implementation details on 5xx errors.
 *
 * @param {Error & { statusCode?: number }} err
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = err.statusCode || 500;

  // Only log server faults; client errors (4xx) are the caller's responsibility
  if (status >= 500) {
    console.error('[TableNow][Error]', err.message, err.stack);
  }

  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = errorHandler;
