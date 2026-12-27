/**
 * Q3 - Order model.
 * Fields: id, customerId (FK -> Customers), orderDate, totalAmount, status.
 * totalAmount is always calculated on the server from database prices;
 * a price sent by the client is never trusted (Q7).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define(
  'Order',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Customers', key: 'id' },
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'Total amount must be a number' },
        min: { args: [0], msg: 'Total amount cannot be negative' },
      },
      get() {
        const value = this.getDataValue('totalAmount');
        return value === null || value === undefined ? value : parseFloat(value);
      },
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Pending',
      validate: {
        isIn: {
          args: [['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']],
          msg: 'Status must be Pending, Confirmed, Shipped, Delivered or Cancelled',
        },
      },
    },
  },
  {
    tableName: 'Orders',
    timestamps: true,
  }
);

module.exports = Order;
