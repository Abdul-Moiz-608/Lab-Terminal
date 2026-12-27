/**
 * Q3 - Sequelize connection to PostgreSQL.
 *
 * All connection settings come from environment variables (see
 * server/.env.example). Copy .env.example to .env and fill in the
 * password of your own PostgreSQL installation.
 */
const { Sequelize } = require('sequelize');
require('dotenv').config({ quiet: true });

const sequelize = new Sequelize(
  process.env.DB_NAME || 'bookstore_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    // Keep the terminal readable; set DB_LOGGING=true to see every SQL query.
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  }
);

module.exports = sequelize;
