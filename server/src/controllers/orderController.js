/**
 * Order controller - used by BOTH order routes:
 *   POST /orders       (the exact Q1 route)
 *   POST /api/orders   (the REST route the React app calls)
 * Both share this one implementation, so behaviour can never drift.
 *
 * Q7 input validation before an order is accepted:
 *   - the customer must be logged in (isAuthenticated middleware)
 *   - bookId must be a positive integer and the book must exist
 *   - quantity must be a positive integer
 *   - quantity must not exceed the available stock
 *   - the total is computed on the server from the DATABASE price;
 *     any price/total sent by the client is ignored
 *   - order creation + stock decrement happen in ONE transaction,
 *     so the database can never end up half-updated
 */
const { sequelize, Book, Order, OrderItem, Customer } = require('../models');

/** POST /orders and POST /api/orders  { customerId?, bookId, quantity } */
async function createOrder(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const { customerId, bookId, quantity } = req.body || {};
    const sessionCustomerId = req.session.customerId;

    // Q1 sends customerId in the body. If it is present it must match
    // the logged-in customer (an admin may order on behalf of someone).
    if (
      customerId !== undefined &&
      Number(customerId) !== sessionCustomerId &&
      req.session.role !== 'admin'
    ) {
      await transaction.rollback();
      return res.status(403).json({
        success: false,
        message: 'You can only place orders for your own account',
      });
    }
    const orderCustomerId =
      customerId !== undefined && req.session.role === 'admin'
        ? Number(customerId)
        : sessionCustomerId;

    // ---- Input validation (Q7) ----
    if (!Number.isInteger(Number(bookId)) || Number(bookId) <= 0) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'A valid bookId is required' });
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number',
      });
    }
    const qty = Number(quantity);

    const customerExists = await Customer.findByPk(orderCustomerId, { transaction });
    if (!customerExists) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Lock the book row inside the transaction so two customers
    // cannot buy the last copy at the same time.
    const book = await Book.findByPk(Number(bookId), {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!book) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    if (qty > book.stock) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: `Only ${book.stock} cop${book.stock === 1 ? 'y' : 'ies'} of "${book.title}" available in stock`,
      });
    }

    // Total is computed from the database price - never trust the client.
    const unitPrice = Number(book.price);
    const totalAmount = Math.round(unitPrice * qty * 100) / 100;

    const order = await Order.create(
      {
        customerId: orderCustomerId,
        orderDate: new Date(),
        totalAmount,
        status: 'Pending',
      },
      { transaction }
    );

    const item = await OrderItem.create(
      { orderId: order.id, bookId: book.id, quantity: qty, price: unitPrice },
      { transaction }
    );

    // Decrement stock in the same transaction.
    book.stock -= qty;
    await book.save({ transaction });

    await transaction.commit();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        id: order.id,
        customerId: order.customerId,
        orderDate: order.orderDate,
        totalAmount: order.totalAmount,
        status: order.status,
        items: [
          {
            id: item.id,
            bookId: item.bookId,
            bookTitle: book.title,
            quantity: item.quantity,
            price: item.price,
          },
        ],
      },
    });
  } catch (err) {
    await transaction.rollback();
    return next(err);
  }
}

/**
 * Q3 - Retrieve all orders of a particular customer using Sequelize
 * associations: Customer -> orders -> items -> book, in one query.
 */
async function getOrdersByCustomerId(customerId) {
  const customer = await Customer.findByPk(customerId, {
    attributes: ['id', 'name', 'email', 'role'],
    include: [
      {
        model: Order,
        as: 'orders',
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Book, as: 'book', attributes: ['id', 'title', 'author', 'category'] }],
          },
        ],
      },
    ],
    order: [[{ model: Order, as: 'orders' }, 'orderDate', 'DESC']],
  });
  return customer ? customer.orders : null;
}

/** GET /api/orders - the logged-in customer's own orders (dashboard). */
async function getMyOrders(req, res, next) {
  try {
    const orders = await getOrdersByCustomerId(req.session.customerId);
    return res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: orders || [],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/orders/customer/:customerId
 * All orders of a particular customer (Q3). A customer may only view
 * their own orders; an admin may view anyone's.
 */
async function getCustomerOrders(req, res, next) {
  try {
    const customerId = Number(req.params.customerId);
    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({ success: false, message: 'A valid customerId is required' });
    }
    if (customerId !== req.session.customerId && req.session.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own orders',
      });
    }

    const orders = await getOrdersByCustomerId(customerId);
    if (orders === null) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Customer orders fetched successfully',
      data: orders,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/orders/all - admin view of every customer's orders
 * (scenario: "Admin manages books and views customer orders").
 */
async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.findAll({
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Book, as: 'book', attributes: ['id', 'title', 'author', 'category'] }],
        },
      ],
      order: [['orderDate', 'DESC']],
    });
    return res.status(200).json({
      success: true,
      message: 'All orders fetched successfully',
      data: orders,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Order status flow (admin order management):
 *   Pending -> Confirmed -> Shipped -> Delivered
 *   Pending/Confirmed -> Cancelled (stock is restored)
 * Delivered and Cancelled are final: no further changes, and an
 * order can never move backwards or skip a step (e.g. a Pending
 * order must be Confirmed before it can be Shipped).
 */
const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

/**
 * PATCH /api/orders/:id/status { status } - admin only (isAdmin).
 * Updates an order's status, e.g. confirming a Pending order.
 * Cancelling restores the stock of every item exactly once, inside
 * the same transaction, with the order and book rows locked - so
 * repeating a cancel can never inflate stock.
 */
async function updateOrderStatus(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(orderId) || orderId <= 0) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'A valid order id is required' });
    }
    if (!ORDER_STATUSES.includes(status)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ORDER_STATUSES.join(', ')}`,
      });
    }

    // Lock the order row so two admins cannot change it at once.
    // (Items are loaded separately below: PostgreSQL cannot apply
    // FOR UPDATE to the nullable side of the items outer join.)
    const order = await Order.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Same status again: harmless no-op (idempotent). In particular
    // a repeated Cancel never restores stock a second time.
    if (order.status === status) {
      await transaction.rollback();
      return res.status(200).json({
        success: true,
        message: `Order #${order.id} is already ${status}`,
        data: { id: order.id, customerId: order.customerId, status: order.status },
      });
    }

    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message:
          allowed.length > 0
            ? `Cannot move order from ${order.status} to ${status}. Next step: ${allowed.join(' or ')}`
            : `Order is ${order.status} and can no longer be changed`,
      });
    }

    if (status === 'Cancelled') {
      const items = await OrderItem.findAll({
        where: { orderId: order.id },
        transaction,
      });
      // Give every ordered copy back to stock, locking each book row.
      for (const item of items) {
        const book = await Book.findByPk(item.bookId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (book) {
          book.stock += item.quantity;
          await book.save({ transaction });
        }
      }
    }

    order.status = status;
    await order.save({ transaction });
    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: `Order #${order.id} marked as ${status}`,
      data: {
        id: order.id,
        customerId: order.customerId,
        orderDate: order.orderDate,
        totalAmount: order.totalAmount,
        status: order.status,
      },
    });
  } catch (err) {
    await transaction.rollback();
    return next(err);
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getCustomerOrders,
  getAllOrders,
  getOrdersByCustomerId,
  updateOrderStatus,
};
