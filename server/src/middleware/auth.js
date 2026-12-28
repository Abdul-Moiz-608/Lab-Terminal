/**
 * Q2 - Authentication / authorization middleware.
 *
 * After a successful login the customer's id and role are stored in
 * the server-side session (express-session). These middleware
 * functions read that session on every protected request:
 *
 *   isAuthenticated - only logged-in users may continue (else 401).
 *                     Protects the customer dashboard / orders.
 *   isAdmin         - only users whose role is 'admin' may continue
 *                     (else 403). Restricts book management and order
 *                     status updates, so a customer cannot do either
 *                     even by calling the API directly.
 */

function isAuthenticated(req, res, next) {
  if (req.session && req.session.customerId) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'You must be logged in to access this resource',
  });
}

function isAdmin(req, res, next) {
  if (!req.session || !req.session.customerId) {
    return res.status(401).json({
      success: false,
      message: 'You must be logged in to access this resource',
    });
  }
  if (req.session.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only admins can perform this action',
    });
  }
  return next();
}

module.exports = { isAuthenticated, isAdmin };
