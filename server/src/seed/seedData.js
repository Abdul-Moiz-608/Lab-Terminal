/**
 * Q3 - Seed data: 3 customers (1 admin + 2 customers) and 8 books.
 * Plain passwords below are ONLY for the local lab demo; the seed
 * script bcrypt-hashes them before inserting, so the database only
 * ever contains hashes (Q7). The same credentials are documented
 * in the README so the examiner can log in.
 */

const customers = [
  {
    name: 'Store Admin',
    email: 'admin@bookstore.com',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    name: 'Ali Hassan',
    email: 'ali@example.com',
    password: 'Customer@123',
    role: 'customer',
  },
  {
    name: 'Sara Khan',
    email: 'sara@example.com',
    password: 'Customer@123',
    role: 'customer',
  },
];

const books = [
  { title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', category: 'Programming', price: 2499, stock: 15 },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', price: 3499, stock: 10 },
  { title: 'Python Crash Course', author: 'Eric Matthes', category: 'Programming', price: 2999, stock: 20 },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', price: 1299, stock: 25 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', price: 1499, stock: 18 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science', price: 1999, stock: 12 },
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', category: 'History', price: 2299, stock: 14 },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Business', price: 1799, stock: 30 },
];

module.exports = { customers, books };
