/**
 * Q4 - RESTful book routes using Express Router.
 * Mounted at /api/books in app.js:
 *   GET    /api/books       list (search / category filter / pagination)
 *   GET    /api/books/:id   single book
 *   POST   /api/books       create   (admin only)
 *   PUT    /api/books/:id   update   (admin only)
 *   DELETE /api/books/:id   delete   (admin only)
 * Logic lives in controllers/bookController.js.
 */
const express = require('express');
const bookController = require('../controllers/bookController');
const { isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', bookController.getBooks);
router.get('/:id', bookController.getBookById);
router.post('/', isAdmin, bookController.createBook);
router.put('/:id', isAdmin, bookController.updateBook);
router.delete('/:id', isAdmin, bookController.deleteBook);

module.exports = router;
