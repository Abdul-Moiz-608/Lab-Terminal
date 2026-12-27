/**
 * Q3 - OrderItem model (join table between Order and Book).
 * Fields: id, orderId (FK -> Orders), bookId (FK -> Books),
 * quantity, price (the book price at the moment of ordering, so
 * old orders keep their original price even if the book price changes).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define(
  'OrderItem',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Orders', key: 'id' },
    },
    bookId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Books', key: 'id' },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: 'Quantity must be a whole number' },
        min: { args: [1], msg: 'Quantity must be at least 1' },
      },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Price must be a number' },
        min: { args: [0], msg: 'Price cannot be negative' },
      },
      get() {
        const value = this.getDataValue('price');
        return value === null || value === undefined ? value : parseFloat(value);
      },
    },
  },
  {
    tableName: 'OrderItems',
    timestamps: true,
  }
);

module.exports = OrderItem;
