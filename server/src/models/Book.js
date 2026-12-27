/**
 * Q3 - Book model.
 * Fields: id, title, author, category, price, stock.
 * Validation guarantees price is positive and stock can never
 * become negative, even if a controller forgets to check.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define(
  'Book',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Title is required' },
        len: { args: [1, 200], msg: 'Title must be between 1 and 200 characters' },
      },
    },
    author: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Author is required' },
      },
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Category is required' },
      },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Price must be a number' },
        min: { args: [0.01], msg: 'Price must be greater than 0' },
      },
      // PostgreSQL returns DECIMAL as a string; expose a real number to the API.
      get() {
        const value = this.getDataValue('price');
        return value === null || value === undefined ? value : parseFloat(value);
      },
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isInt: { msg: 'Stock must be a whole number' },
        min: { args: [0], msg: 'Stock cannot be negative' },
      },
    },
  },
  {
    tableName: 'Books',
    timestamps: true,
  }
);

module.exports = Book;
