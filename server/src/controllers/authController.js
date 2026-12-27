/**
 * Q2 + Q7 - Authentication controller.
 *
 * Registration: the password is hashed with bcryptjs before it is
 * stored; the plain password never touches the database.
 * Login: the customer is looked up in PostgreSQL by email and the
 * submitted password is checked with bcrypt.compare against the
 * stored hash. On success the customer id + role are saved into
 * the express-session, and the browser receives a session cookie.
 * Logout: the session is destroyed.
 */
const bcrypt = require('bcryptjs');
const { Customer } = require('../models');

const SALT_ROUNDS = 10;

/** POST /api/auth/register  { name, email, password } */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Name is required (at least 2 characters)' });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Customer.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    // Q7: hash the password with bcrypt before saving.
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'customer', // public registration always creates a customer
    });

    // Log the new customer in immediately by creating the session.
    req.session.customerId = customer.id;
    req.session.role = customer.role;

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: customer.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/login  { email, password } */
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Verify the credentials against PostgreSQL.
    const customer = await Customer.findOne({
      where: { email: String(email).trim().toLowerCase() },
    });

    // Same message for "no such user" and "wrong password" so an
    // attacker cannot discover which emails are registered.
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Q7: compare the submitted password with the stored bcrypt hash.
    const passwordMatches = await bcrypt.compare(String(password), customer.password);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Create the session: from now on the cookie identifies this user.
    req.session.customerId = customer.id;
    req.session.role = customer.role;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: customer.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/logout - destroys the session. */
function logout(req, res, next) {
  if (!req.session) {
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  }
  return req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  });
}

/** GET /api/auth/me - who is logged in? (used by the React app) */
async function getCurrentUser(req, res, next) {
  try {
    if (!req.session || !req.session.customerId) {
      return res.status(401).json({ success: false, message: 'Not logged in' });
    }
    const customer = await Customer.findByPk(req.session.customerId);
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Not logged in' });
    }
    return res.status(200).json({
      success: true,
      message: 'Current user fetched successfully',
      data: customer.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, logout, getCurrentUser };
