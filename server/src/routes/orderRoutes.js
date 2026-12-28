/**
 * Order routes, mounted at /api/orders. Every route requires a
 * logged-in session (isAuthenticated protects the customer
 * dashboard / orders - Q2):
 *   POST /api/orders                      place an order
 *   GET  /api/orders                      my orders
 *   GET  /api/orders/all                  all customer orders (admin)
 *   GET  /api/orders/customer/:customerId orders of one customer (Q3)
 *   PATCH /api/orders/:id/status          update order status (admin)
 */
const express = require('express');
const orderController = require('../controllers/orderController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(isAuthenticated);

router.post('/', orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/all', isAdmin, orderController.getAllOrders);
router.get('/customer/:customerId', orderController.getCustomerOrders);
router.patch('/:id/status', isAdmin, orderController.updateOrderStatus);

module.exports = router;
