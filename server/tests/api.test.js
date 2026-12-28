/**
 * Automated integration tests (node:test + supertest) against a
 * REAL PostgreSQL database named "bookstore_test".
 *
 * One-time setup (see README):  CREATE DATABASE bookstore_test;
 * Then run:                     npm test
 *
 * The suite resets and seeds the test database, then exercises
 * Q1-Q7: basic routes, auth/session, Sequelize associations,
 * REST CRUD + pagination/search/filter, role enforcement, order
 * validation + stock handling, and the security middleware.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

// Always test against the dedicated test database, never the dev one.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'bookstore_test';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-secret';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const createApp = require('../src/app');
const { sequelize, Customer, Book } = require('../src/models');
const { seedDatabase } = require('../src/seed/seed');

// High login limit for the main suite; the limiter itself is
// tested separately at the bottom with a strict limit.
const app = createApp({ loginRateLimitMax: 100 });

const adminAgent = request.agent(app);
const customerAgent = request.agent(app); // ali@example.com
const otherAgent = request.agent(app); // sara@example.com

let aliId;
let saraId;
let programmingBook; // a seeded Programming book
let orderBook; // book used for order tests
let createdBookId;

// Capture the Q1 logger output instead of spamming the test report.
const logLines = [];
const originalLog = console.log;

before(async () => {
  console.log = (...args) => logLines.push(args.join(' '));

  await seedDatabase({ reset: true });

  const ali = await Customer.findOne({ where: { email: 'ali@example.com' } });
  const sara = await Customer.findOne({ where: { email: 'sara@example.com' } });
  aliId = ali.id;
  saraId = sara.id;
  programmingBook = await Book.findOne({ where: { category: 'Programming' }, order: [['id', 'ASC']] });
  orderBook = await Book.findOne({ where: { title: 'Clean Code' } });

  await adminAgent.post('/api/auth/login').send({ email: 'admin@bookstore.com', password: 'Admin@123' }).expect(200);
  await customerAgent.post('/api/auth/login').send({ email: 'ali@example.com', password: 'Customer@123' }).expect(200);
  await otherAgent.post('/api/auth/login').send({ email: 'sara@example.com', password: 'Customer@123' }).expect(200);
});

after(async () => {
  console.log = originalLog;
  await sequelize.close();
});

describe('Q3 seed data', () => {
  it('seeds 3 customers (1 admin) and 8 books', async () => {
    assert.equal(await Customer.count(), 3);
    assert.equal(await Customer.count({ where: { role: 'admin' } }), 1);
    assert.equal(await Book.count(), 8);
  });

  it('stores passwords as bcrypt hashes, never plain text (Q7)', async () => {
    const admin = await Customer.findOne({ where: { email: 'admin@bookstore.com' } });
    assert.notEqual(admin.password, 'Admin@123');
    assert.match(admin.password, /^\$2[aby]\$/);
  });

  it('seed is safe to re-run without duplicate-key crashes', async () => {
    const result = await seedDatabase({ reset: false });
    assert.equal(result.createdCustomers, 0);
    assert.equal(result.createdBooks, 0);
    assert.equal(await Book.count(), 8);
  });
});

describe('Q1 basic Express routes', () => {
  it('GET / returns the welcome message', async () => {
    const res = await request(app).get('/').expect(200);
    assert.equal(res.body.success, true);
    assert.match(res.body.message, /Welcome to the Online Bookstore/);
  });

  it('GET /books returns all books as JSON', async () => {
    const res = await request(app).get('/books').expect(200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 8);
    assert.ok(res.body.data[0].title);
  });

  it('GET /books/:id returns a single book', async () => {
    const res = await request(app).get(`/books/${programmingBook.id}`).expect(200);
    assert.equal(res.body.data.id, programmingBook.id);
    assert.equal(res.body.data.category, 'Programming');
  });

  it('GET /books/:id returns 404 for a missing book', async () => {
    const res = await request(app).get('/books/99999').expect(404);
    assert.equal(res.body.success, false);
  });

  it('GET /search?category=Programming filters by category', async () => {
    const res = await request(app).get('/search?category=Programming').expect(200);
    assert.equal(res.body.data.length, 3);
    assert.ok(res.body.data.every((b) => b.category === 'Programming'));
  });

  it('GET /search without a category returns 400', async () => {
    await request(app).get('/search').expect(400);
  });

  it('logging middleware records HTTP method + URL', async () => {
    await request(app).get('/books').expect(200);
    assert.ok(logLines.some((line) => line.includes('GET /books')));
  });
});

describe('Q4 REST API /api/books', () => {
  it('GET /api/books supports pagination (page + limit)', async () => {
    const page1 = await request(app).get('/api/books?page=1&limit=3').expect(200);
    assert.equal(page1.body.data.length, 3);
    assert.equal(page1.body.pagination.totalBooks, 8);
    assert.equal(page1.body.pagination.totalPages, 3);
    assert.equal(page1.body.pagination.currentPage, 1);

    const page2 = await request(app).get('/api/books?page=2&limit=3').expect(200);
    assert.equal(page2.body.data.length, 3);
    assert.notEqual(page2.body.data[0].id, page1.body.data[0].id);
  });

  it('GET /api/books?search= searches by title (case-insensitive)', async () => {
    const res = await request(app).get('/api/books?search=clean').expect(200);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].title, 'Clean Code');
  });

  it('GET /api/books?category= filters by category', async () => {
    const res = await request(app).get('/api/books?category=Fiction').expect(200);
    assert.equal(res.body.data.length, 2);
    assert.ok(res.body.data.every((b) => b.category === 'Fiction'));
  });

  it('search input cannot inject SQL (parameterized queries, Q7)', async () => {
    const res = await request(app)
      .get(`/api/books?search=${encodeURIComponent("' OR '1'='1")}`)
      .expect(200);
    assert.equal(res.body.data.length, 0);
  });

  it('GET /api/books/:id returns 404 for a missing book', async () => {
    await request(app).get('/api/books/99999').expect(404);
  });

  it('anonymous users cannot create books (401)', async () => {
    await request(app)
      .post('/api/books')
      .send({ title: 'Hacked', author: 'X', category: 'Fiction', price: 100, stock: 1 })
      .expect(401);
  });

  it('customers cannot create/update/delete books (403, Q2 isAdmin)', async () => {
    await customerAgent
      .post('/api/books')
      .send({ title: 'Nope', author: 'X', category: 'Fiction', price: 100, stock: 1 })
      .expect(403);
    await customerAgent.put(`/api/books/${programmingBook.id}`).send({ price: 1 }).expect(403);
    await customerAgent.delete(`/api/books/${programmingBook.id}`).expect(403);
  });

  it('admin can create a book (201)', async () => {
    const res = await adminAgent
      .post('/api/books')
      .send({ title: 'The Pragmatic Programmer', author: 'David Thomas', category: 'Programming', price: 3999, stock: 7 })
      .expect(201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.title, 'The Pragmatic Programmer');
    createdBookId = res.body.data.id;
  });

  it('admin create with invalid price/stock returns 400', async () => {
    await adminAgent
      .post('/api/books')
      .send({ title: 'Bad', author: 'X', category: 'Fiction', price: -5, stock: 1 })
      .expect(400);
    await adminAgent
      .post('/api/books')
      .send({ title: 'Bad', author: 'X', category: 'Fiction', price: 100, stock: -1 })
      .expect(400);
    await adminAgent.post('/api/books').send({ author: 'X' }).expect(400);
  });

  it('admin can update a book (200)', async () => {
    const res = await adminAgent
      .put(`/api/books/${createdBookId}`)
      .send({ price: 3799, stock: 9 })
      .expect(200);
    assert.equal(res.body.data.price, 3799);
    assert.equal(res.body.data.stock, 9);
  });

  it('admin update of a missing book returns 404', async () => {
    await adminAgent.put('/api/books/99999').send({ price: 100 }).expect(404);
  });

  it('admin can delete a book (200), then it is gone (404)', async () => {
    await adminAgent.delete(`/api/books/${createdBookId}`).expect(200);
    await request(app).get(`/api/books/${createdBookId}`).expect(404);
    await adminAgent.delete(`/api/books/${createdBookId}`).expect(404);
  });
});

describe('Q2 authentication and sessions', () => {
  it('register creates a customer account and starts a session (201)', async () => {
    const agent = request.agent(app);
    const res = await agent
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'secret123' })
      .expect(201);
    assert.equal(res.body.data.email, 'test@example.com');
    assert.equal(res.body.data.role, 'customer');
    assert.equal(res.body.data.password, undefined);

    const me = await agent.get('/api/auth/me').expect(200);
    assert.equal(me.body.data.email, 'test@example.com');
  });

  it('register with a duplicate email returns 409', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Copy Cat', email: 'ali@example.com', password: 'secret123' })
      .expect(409);
  });

  it('register validates email and password (400)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bad Email', email: 'not-an-email', password: 'secret123' })
      .expect(400);
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Short Pass', email: 'short@example.com', password: '123' })
      .expect(400);
  });

  it('login with a wrong password returns 401', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'ali@example.com', password: 'wrong-password' })
      .expect(401);
  });

  it('login with correct credentials creates a session; /me works', async () => {
    const agent = request.agent(app);
    const res = await agent
      .post('/api/auth/login')
      .send({ email: 'ali@example.com', password: 'Customer@123' })
      .expect(200);
    assert.equal(res.body.data.role, 'customer');
    assert.ok(res.headers['set-cookie']?.some((c) => c.includes('connect.sid')));

    await agent.get('/api/auth/me').expect(200);
  });

  it('protected routes reject anonymous users (401, isAuthenticated)', async () => {
    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/orders').expect(401);
    await request(app).post('/orders').send({ customerId: aliId, bookId: orderBook.id, quantity: 1 }).expect(401);
  });

  it('logout destroys the session', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: 'sara@example.com', password: 'Customer@123' }).expect(200);
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(200);
    await agent.get('/api/auth/me').expect(401);
    await agent.get('/api/orders').expect(401);
  });
});

describe('Orders (Q1 POST /orders + Q6 POST /api/orders)', () => {
  it('customer places an order via POST /orders: total from DB price, stock decremented', async () => {
    const beforeBook = await Book.findByPk(orderBook.id);
    const res = await customerAgent
      .post('/orders')
      .send({ customerId: aliId, bookId: orderBook.id, quantity: 2, price: 1, totalAmount: 1 })
      .expect(201);

    assert.equal(res.body.success, true);
    // Client-sent fake price/total are ignored; server uses DB price.
    assert.equal(res.body.data.totalAmount, beforeBook.price * 2);
    assert.equal(res.body.data.status, 'Pending');
    assert.equal(res.body.data.items[0].quantity, 2);

    const afterBook = await Book.findByPk(orderBook.id);
    assert.equal(afterBook.stock, beforeBook.stock - 2);
  });

  it('customer places an order via POST /api/orders', async () => {
    const res = await customerAgent
      .post('/api/orders')
      .send({ bookId: programmingBook.id, quantity: 1 })
      .expect(201);
    assert.equal(res.body.data.customerId, aliId);
  });

  it('ordering more than the available stock returns 400 and keeps stock', async () => {
    const book = await Book.findByPk(orderBook.id);
    await customerAgent
      .post('/api/orders')
      .send({ bookId: orderBook.id, quantity: book.stock + 100 })
      .expect(400);
    const afterBook = await Book.findByPk(orderBook.id);
    assert.equal(afterBook.stock, book.stock);
  });

  it('invalid quantity returns 400 (0, negative, fractional, text)', async () => {
    for (const quantity of [0, -1, 1.5, 'abc']) {
      await customerAgent.post('/api/orders').send({ bookId: orderBook.id, quantity }).expect(400);
    }
  });

  it('missing/invalid bookId returns 400; unknown book returns 404', async () => {
    await customerAgent.post('/api/orders').send({ quantity: 1 }).expect(400);
    await customerAgent.post('/api/orders').send({ bookId: 'xyz', quantity: 1 }).expect(400);
    await customerAgent.post('/api/orders').send({ bookId: 99999, quantity: 1 }).expect(404);
  });

  it('a customer cannot order for another customer (403)', async () => {
    await customerAgent
      .post('/orders')
      .send({ customerId: saraId, bookId: orderBook.id, quantity: 1 })
      .expect(403);
  });
});

describe('Q3 orders by customer via associations', () => {
  it('GET /api/orders returns my orders with items and book details', async () => {
    const res = await customerAgent.get('/api/orders').expect(200);
    assert.ok(res.body.data.length >= 2);
    const first = res.body.data[0];
    assert.ok(Array.isArray(first.items));
    assert.ok(first.items[0].book.title);
  });

  it('GET /api/orders/customer/:id returns that customer\'s orders', async () => {
    const res = await customerAgent.get(`/api/orders/customer/${aliId}`).expect(200);
    assert.ok(res.body.data.length >= 2);
    assert.ok(res.body.data.every((o) => o.customerId === aliId));
  });

  it('a customer cannot view another customer\'s orders (403)', async () => {
    await otherAgent.get(`/api/orders/customer/${aliId}`).expect(403);
  });

  it('admin views all customer orders; customer is forbidden (403)', async () => {
    const res = await adminAgent.get('/api/orders/all').expect(200);
    assert.ok(res.body.data.length >= 2);
    assert.ok(res.body.data[0].customer.email);

    await customerAgent.get('/api/orders/all').expect(403);
  });
});

describe('Admin order status management (confirm/ship/deliver/cancel)', () => {
  let flowOrderId;

  it('admin confirms a Pending order and progresses it to Delivered', async () => {
    const created = await customerAgent
      .post('/api/orders')
      .send({ bookId: programmingBook.id, quantity: 1 })
      .expect(201);
    flowOrderId = created.body.data.id;
    assert.equal(created.body.data.status, 'Pending');

    for (const status of ['Confirmed', 'Shipped', 'Delivered']) {
      const res = await adminAgent
        .patch(`/api/orders/${flowOrderId}/status`)
        .send({ status })
        .expect(200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.status, status);
    }

    // The customer sees the final status on their own orders.
    const mine = await customerAgent.get('/api/orders').expect(200);
    const mineOrder = mine.body.data.find((o) => o.id === flowOrderId);
    assert.equal(mineOrder.status, 'Delivered');
  });

  it('rejects skipped, backward and final-state transitions (400)', async () => {
    const created = await customerAgent
      .post('/api/orders')
      .send({ bookId: programmingBook.id, quantity: 1 })
      .expect(201);
    const id = created.body.data.id;

    // Cannot skip confirmation, and unknown statuses are invalid.
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Shipped' }).expect(400);
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Delivered' }).expect(400);
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Foo' }).expect(400);
    await adminAgent.patch(`/api/orders/${id}/status`).send({}).expect(400);

    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Confirmed' }).expect(200);
    // Cannot move backwards.
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Pending' }).expect(400);

    // Delivered is final.
    await adminAgent
      .patch(`/api/orders/${flowOrderId}/status`)
      .send({ status: 'Cancelled' })
      .expect(400);
  });

  it('same-status update is a harmless 200 no-op', async () => {
    const res = await adminAgent
      .patch(`/api/orders/${flowOrderId}/status`)
      .send({ status: 'Delivered' })
      .expect(200);
    assert.equal(res.body.data.status, 'Delivered');
  });

  it('customers get 403 and anonymous users get 401', async () => {
    await customerAgent
      .patch(`/api/orders/${flowOrderId}/status`)
      .send({ status: 'Confirmed' })
      .expect(403);
    await request(app)
      .patch(`/api/orders/${flowOrderId}/status`)
      .send({ status: 'Confirmed' })
      .expect(401);
  });

  it('unknown order returns 404; invalid id returns 400', async () => {
    await adminAgent.patch('/api/orders/99999/status').send({ status: 'Confirmed' }).expect(404);
    await adminAgent.patch('/api/orders/xyz/status').send({ status: 'Confirmed' }).expect(400);
  });

  it('cancelling restores stock exactly once', async () => {
    const before = await Book.findByPk(orderBook.id);
    const created = await customerAgent
      .post('/api/orders')
      .send({ bookId: orderBook.id, quantity: 2 })
      .expect(201);
    const id = created.body.data.id;
    assert.equal((await Book.findByPk(orderBook.id)).stock, before.stock - 2);

    const res = await adminAgent
      .patch(`/api/orders/${id}/status`)
      .send({ status: 'Cancelled' })
      .expect(200);
    assert.equal(res.body.data.status, 'Cancelled');
    assert.equal((await Book.findByPk(orderBook.id)).stock, before.stock);

    // Repeating the cancel must not inflate stock again.
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Cancelled' }).expect(200);
    assert.equal((await Book.findByPk(orderBook.id)).stock, before.stock);

    // Cancelled is final.
    await adminAgent.patch(`/api/orders/${id}/status`).send({ status: 'Confirmed' }).expect(400);
  });
});

describe('Q7 security middleware', () => {
  it('Helmet security headers are present', async () => {
    const res = await request(app).get('/').expect(200);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.headers['x-frame-options'] || res.headers['content-security-policy']);
  });

  it('CORS allows only http://localhost:5173, with credentials', async () => {
    const allowed = await request(app)
      .get('/api/books')
      .set('Origin', 'http://localhost:5173')
      .expect(200);
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5173');
    assert.equal(allowed.headers['access-control-allow-credentials'], 'true');

    const evil = await request(app)
      .get('/api/books')
      .set('Origin', 'http://evil.example.com')
      .expect(200);
    assert.notEqual(evil.headers['access-control-allow-origin'], 'http://evil.example.com');
  });

  it('login rate limit: max attempts then 429', async () => {
    // Same app factory, strict limit of 3 (production default is 5 / 10 min).
    const strictApp = createApp({ loginRateLimitMax: 3 });
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      await request(strictApp)
        .post('/api/auth/login')
        .send({ email: 'ali@example.com', password: 'wrong-password' })
        .expect(401);
    }
    const blocked = await request(strictApp)
      .post('/api/auth/login')
      .send({ email: 'ali@example.com', password: 'wrong-password' })
      .expect(429);
    assert.equal(blocked.body.success, false);
  });

  it('unknown routes return JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist').expect(404);
    assert.equal(res.body.success, false);
  });
});
