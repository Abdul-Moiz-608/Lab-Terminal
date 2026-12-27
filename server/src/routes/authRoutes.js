/**
 * Q2 - Authentication routes, mounted at /api/auth:
 *   POST /api/auth/register  create account (bcrypt-hashed password)
 *   POST /api/auth/login     verify against PostgreSQL, start session
 *   POST /api/auth/logout    destroy the session
 *   GET  /api/auth/me        currently logged-in customer
 * Login is protected by the rate limiter (Q7: max 5 attempts / 10 min).
 */
const express = require('express');
const authController = require('../controllers/authController');
const { createLoginRateLimiter } = require('../middleware/rateLimit');

function createAuthRouter(loginRateLimitMax = 5) {
  const router = express.Router();
  const loginRateLimiter = createLoginRateLimiter(loginRateLimitMax);

  router.post('/register', authController.register);
  router.post('/login', loginRateLimiter, authController.login);
  router.post('/logout', authController.logout);
  router.get('/me', authController.getCurrentUser);

  return router;
}

module.exports = createAuthRouter;
