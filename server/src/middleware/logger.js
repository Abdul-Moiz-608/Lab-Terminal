/**
 * Q1 - Logging middleware.
 * Runs for every incoming request and logs the HTTP method and URL,
 * e.g. "[2026-12-27T11:44:53.000Z] GET /api/books".
 */
function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}

module.exports = logger;
