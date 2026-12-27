/**
 * Q7 - Login rate limiting.
 * A client may attempt to log in at most 5 times within 10 minutes;
 * further attempts receive HTTP 429. This slows down brute-force
 * password guessing. Successful logins do not count against the limit.
 */
const { rateLimit } = require('express-rate-limit');

function createLoginRateLimiter(maxAttempts = 5) {
  return rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: maxAttempts, // 5 attempts per window (per IP)
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many login attempts. Please try again after 10 minutes',
    },
  });
}

module.exports = { createLoginRateLimiter };
