/**
 * Q3 - Seed script. Run with:  npm run seed
 *
 * Inserts the demo customers (passwords bcrypt-hashed) and books.
 * It is safe to re-run: existing customers/books are detected and
 * skipped, so re-running never crashes with a duplicate-key error
 * and never wipes orders you placed while testing.
 *
 * To start completely fresh (drop all tables and re-seed):
 *   PowerShell:  $env:SEED_RESET="true"; npm run seed
 *   bash:        SEED_RESET=true npm run seed
 */
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const { sequelize, Customer, Book } = require('../models');
const { customers, books } = require('./seedData');

async function seedDatabase({ reset = false } = {}) {
  await sequelize.authenticate();
  // reset=true drops and recreates every table; otherwise tables
  // are only created when missing.
  await sequelize.sync({ force: reset });

  let createdCustomers = 0;
  for (const customer of customers) {
    const [, created] = await Customer.findOrCreate({
      where: { email: customer.email },
      defaults: {
        name: customer.name,
        email: customer.email,
        password: await bcrypt.hash(customer.password, 10),
        role: customer.role,
      },
    });
    if (created) createdCustomers += 1;
  }

  let createdBooks = 0;
  for (const book of books) {
    const [, created] = await Book.findOrCreate({
      where: { title: book.title },
      defaults: book,
    });
    if (created) createdBooks += 1;
  }

  return { createdCustomers, createdBooks };
}

if (require.main === module) {
  seedDatabase({ reset: process.env.SEED_RESET === 'true' })
    .then(async ({ createdCustomers, createdBooks }) => {
      console.log(
        `Seed complete: ${createdCustomers} new customer(s), ${createdBooks} new book(s) inserted.`
      );
      console.log('Demo logins (see README): admin@bookstore.com / Admin@123');
      console.log('                          ali@example.com     / Customer@123');
      await sequelize.close();
    })
    .catch(async (err) => {
      console.error('Seeding failed. Is PostgreSQL running and server/.env correct?');
      console.error(err.message);
      await sequelize.close().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedDatabase };
