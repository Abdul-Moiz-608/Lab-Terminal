/**
 * Q1 - Basic Express routes, exactly as asked in the question:
 *   GET  /                  -> welcome message
 *   GET  /books             -> all books as JSON
 *   GET  /books/:id         -> one book by id
 *   GET  /search?category=Programming -> books filtered by category
 *   POST /orders            -> place an order { customerId, bookId, quantity }
 * (The logging middleware that prints method + URL for every
 * request is registered in app.js.)
 */
const express = require('express');
const { Op } = require('sequelize');
const { Book } = require('../models');
const { isAuthenticated } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

const router = express.Router();

// GET / - welcome message
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Online Bookstore API',
    data: {
      endpoints: [
        'GET /books',
        'GET /books/:id',
        'GET /search?category=Programming',
        'POST /orders',
        'GET /api/books',
        'POST /api/auth/login',
      ],
    },
  });
});

// GET /books - return all books in JSON format
router.get('/books', async (req, res, next) => {
  try {
    const books = await Book.findAll({ order: [['id', 'ASC']] });
    return res.status(200).json({
      success: true,
      message: 'Books fetched successfully',
      data: books,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /books/:id - return a single book by its id
router.get('/books/:id', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Book fetched successfully',
      data: book,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /search?category=Programming - filter books by category
router.get('/search', async (req, res, next) => {
  try {
    const { category } = req.query;
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a category, e.g. /search?category=Programming',
      });
    }
    const books = await Book.findAll({
      where: { category: { [Op.iLike]: category } },
      order: [['id', 'ASC']],
    });
    return res.status(200).json({
      success: true,
      message: `Books in category "${category}" fetched successfully`,
      data: books,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /orders - accept customerId, bookId and quantity.
// The customer must be logged in (session), and the shared order
// controller validates stock and computes the total server-side.
router.post('/orders', isAuthenticated, orderController.createOrder);

module.exports = router;
