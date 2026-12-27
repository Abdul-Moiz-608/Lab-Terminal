/**
 * Central error handling so every failure returns the same JSON
 * shape used across the API: { success: false, message: "..." }.
 */
const { ValidationError, UniqueConstraintError } = require('sequelize');

// 404 for any route that does not exist.
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Sequelize validation problems are the client's fault -> 400.
  if (err instanceof ValidationError && !(err instanceof UniqueConstraintError)) {
    return res.status(400).json({
      success: false,
      message: err.errors.map((e) => e.message).join(', '),
    });
  }
  // Unique constraint (e.g. duplicate email) -> 409 Conflict.
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({
      success: false,
      message: err.errors.map((e) => e.message).join(', '),
    });
  }
  // Malformed JSON body -> 400.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  }

  console.error(err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };
