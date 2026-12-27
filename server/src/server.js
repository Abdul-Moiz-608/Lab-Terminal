/**
 * Server entry point: connect to PostgreSQL, create the tables if
 * they do not exist yet (Sequelize sync), then start listening.
 *
 * Run the seed script once to insert demo customers and books:
 *   npm run seed
 */
require('dotenv').config({ quiet: true });
const createApp = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL successfully.');

    // Creates Customers / Books / Orders / OrderItems if missing.
    await sequelize.sync();
    console.log('Database tables are ready.');

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Bookstore server running at http://localhost:${PORT}`);
      console.log('Try: GET /  |  GET /books  |  GET /api/books');
    });
  } catch (err) {
    console.error('Failed to start the server.');
    console.error(
      'Check that PostgreSQL is running, the database exists, and ' +
        'server/.env has the correct DB_NAME / DB_USER / DB_PASSWORD.'
    );
    console.error(err.message);
    process.exit(1);
  }
}

start();
