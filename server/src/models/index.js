/**
 * Q3 - Model associations (relationships).
 *
 *   Customer 1 ----< Order 1 ----< OrderItem >---- 1 Book
 *
 * One customer places many orders; one order contains many order
 * items; each order item refers to exactly one book. These
 * associations let Sequelize JOIN the tables for us, e.g.
 * "all orders of a particular customer, with their books".
 */
const sequelize = require('../config/database');
const Customer = require('./Customer');
const Book = require('./Book');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

// A customer has many orders; each order belongs to one customer.
Customer.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });
Order.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

// An order has many items; each item belongs to one order.
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// A book appears in many order items; each item refers to one book.
Book.hasMany(OrderItem, { foreignKey: 'bookId', as: 'orderItems' });
OrderItem.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

module.exports = { sequelize, Customer, Book, Order, OrderItem };
