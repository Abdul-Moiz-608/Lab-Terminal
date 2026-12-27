/**
 * Express application setup.
 *
 * Middleware order matters:
 *   1. helmet        - security headers (Q7)
 *   2. cors          - only the React app (http://localhost:5173) may
 *                      call this API from a browser, with credentials
 *                      so the session cookie is allowed (Q7)
 *   3. express.json  - parse JSON request bodies
 *   4. logger        - log HTTP method + URL of every request (Q1)
 *   5. session       - express-session cookie-based login (Q2)
 *   6. routes        - Q1 basic routes + /api REST routes
 *   7. 404 + errors  - consistent JSON error shape (Q4)
 */
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const cors = require('cors');
require('dotenv').config({ quiet: true });

const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const basicRoutes = require('./routes/basicRoutes');
const bookRoutes = require('./routes/bookRoutes');
const orderRoutes = require('./routes/orderRoutes');
const createAuthRouter = require('./routes/authRoutes');

function createApp(options = {}) {
  const app = express();

  // Q7: Helmet sets secure HTTP headers (X-Content-Type-Options,
  // X-Frame-Options, Strict-Transport-Security, ...).
  app.use(helmet());

  // Q7: CORS restricted to the React frontend origin only.
  // credentials: true lets the browser send/receive the session cookie.
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Q1: log the HTTP method and URL of every request.
  app.use(logger);

  // Q2: server-side session. The browser only holds a signed,
  // httpOnly cookie; the actual login data stays on the server.
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me-in-env',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true, // JavaScript in the browser cannot read the cookie
        sameSite: 'lax', // works for localhost:5173 -> localhost:5000
        secure: false, // true only behind HTTPS in production
        maxAge: 24 * 60 * 60 * 1000, // 1 day
      },
    })
  );

  // Q1 basic routes: GET /, /books, /books/:id, /search, POST /orders
  app.use('/', basicRoutes);

  // Q4 REST API + Q2 auth + orders
  app.use('/api/books', bookRoutes);
  app.use('/api/auth', createAuthRouter(options.loginRateLimitMax ?? 5));
  app.use('/api/orders', orderRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
