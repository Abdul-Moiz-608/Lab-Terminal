/**
 * Q4 - Book controller: all book business logic lives here, the
 * routes file only maps URLs to these functions.
 *
 * Every response uses one consistent JSON shape:
 *   success -> { success: true,  message: "...", data: ... }
 *   failure -> { success: false, message: "..." }
 *
 * All database access goes through Sequelize model methods, which
 * build parameterized queries - user input is never concatenated
 * into SQL, so SQL injection is not possible here (Q7).
 */
const { Op } = require('sequelize');
const { Book } = require('../models');

/**
 * GET /api/books
 * Supports:
 *   ?search=javascript   -> search by title (case-insensitive)
 *   ?category=Programming -> filter by category
 *   ?page=1&limit=10      -> pagination
 */
async function getBooks(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.search) {
      // iLike = case-insensitive LIKE in PostgreSQL; the value is
      // still sent as a bound parameter by Sequelize.
      where.title = { [Op.iLike]: `%${req.query.search}%` };
    }
    if (req.query.category) {
      where.category = { [Op.iLike]: req.query.category };
    }

    const { count, rows } = await Book.findAndCountAll({
      where,
      order: [['id', 'ASC']],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      message: 'Books fetched successfully',
      data: rows,
      pagination: {
        totalBooks: count,
        totalPages: Math.max(Math.ceil(count / limit), 1),
        currentPage: page,
        limit,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/books/:id (also used by the Q1 route GET /books/:id) */
async function getBookById(req, res, next) {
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
}

/**
 * Validate the fields an admin sends when creating/updating a book.
 * Returns an error message string, or null when the input is valid.
 * (Sequelize model validation is the second line of defence.)
 */
function validateBookInput(body, { partial = false } = {}) {
  const { title, author, category, price, stock } = body || {};

  if (!partial || title !== undefined) {
    if (!title || typeof title !== 'string' || !title.trim()) return 'Title is required';
  }
  if (!partial || author !== undefined) {
    if (!author || typeof author !== 'string' || !author.trim()) return 'Author is required';
  }
  if (!partial || category !== undefined) {
    if (!category || typeof category !== 'string' || !category.trim()) return 'Category is required';
  }
  if (!partial || price !== undefined) {
    if (price === undefined || price === null || Number.isNaN(Number(price)) || Number(price) <= 0) {
      return 'Price must be a number greater than 0';
    }
  }
  if (stock !== undefined) {
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return 'Stock must be a non-negative whole number';
    }
  }
  return null;
}

/** POST /api/books  (admin only - enforced by isAdmin middleware) */
async function createBook(req, res, next) {
  try {
    const error = validateBookInput(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const { title, author, category, price, stock } = req.body;
    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      price: Number(price),
      stock: stock === undefined ? 0 : Number(stock),
    });

    return res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: book,
    });
  } catch (err) {
    return next(err);
  }
}

/** PUT /api/books/:id  (admin only) */
async function updateBook(req, res, next) {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    const error = validateBookInput(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const { title, author, category, price, stock } = req.body;
    if (title !== undefined) book.title = title.trim();
    if (author !== undefined) book.author = author.trim();
    if (category !== undefined) book.category = category.trim();
    if (price !== undefined) book.price = Number(price);
    if (stock !== undefined) book.stock = Number(stock);
    await book.save();

    return res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: book,
    });
  } catch (err) {
    return next(err);
  }
}

/** DELETE /api/books/:id  (admin only) */
async function deleteBook(req, res, next) {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    await book.destroy();
    return res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
      data: { id: book.id },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook };
