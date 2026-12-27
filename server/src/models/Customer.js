/**
 * Q3 - Customer model.
 * Fields: id, name, email (unique), password (bcrypt hash), role.
 * The role decides what the user may do: 'customer' can browse and
 * order books, 'admin' can also add / update / delete books (Q2).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Customer = sequelize.define(
  'Customer',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name is required' },
        len: { args: [2, 100], msg: 'Name must be between 2 and 100 characters' },
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'An account with this email already exists' },
      validate: {
        isEmail: { msg: 'Please provide a valid email address' },
        notEmpty: { msg: 'Email is required' },
      },
    },
    // Stores ONLY the bcrypt hash, never the plain-text password (Q7).
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'customer',
      validate: {
        isIn: {
          args: [['customer', 'admin']],
          msg: "Role must be either 'customer' or 'admin'",
        },
      },
    },
  },
  {
    tableName: 'Customers',
    timestamps: true,
  }
);

/**
 * Return a safe copy of the customer without the password hash,
 * so API responses never leak credential material.
 */
Customer.prototype.toSafeJSON = function toSafeJSON() {
  return {
    id: this.id,
    name: this.name,
    email: this.email,
    role: this.role,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = Customer;
