/**
 * Q6 - Orders page (route /orders): the customer dashboard.
 * Protected route - only a logged-in customer reaches it, and the
 * API only ever returns that customer's own orders (Q2).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../components/BookCard';

export function OrdersTable({ orders, showCustomer = false }) {
  if (!orders || orders.length === 0) {
    return (
      <div className="state-box">
        <p>No orders yet.</p>
        <Link to="/books" className="btn btn-primary">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Order #</th>
            {showCustomer && <th>Customer</th>}
            <th>Book</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              {showCustomer && (
                <td>
                  {order.customer?.name}
                  <br />
                  <span className="muted">{order.customer?.email}</span>
                </td>
              )}
              <td>
                {order.items?.map((item) => (
                  <div key={item.id}>{item.book?.title || `Book #${item.bookId}`}</div>
                ))}
              </td>
              <td>{order.items?.reduce((sum, item) => sum + item.quantity, 0)}</td>
              <td>
                {order.items?.map((item) => (
                  <div key={item.id}>{formatPrice(item.price)}</div>
                ))}
              </td>
              <td>{formatPrice(order.totalAmount)}</td>
              <td>{new Date(order.orderDate).toLocaleDateString()}</td>
              <td>
                <span className="badge badge-status">{order.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .myOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <div className="section-head">
        <h2>My Orders</h2>
        {user && <span className="muted">Signed in as {user.name} ({user.email})</span>}
      </div>

      {loading && (
        <div className="state-box">
          <div className="spinner" aria-label="Loading orders" />
          <p>Loading your orders…</p>
        </div>
      )}
      {!loading && error && (
        <div className="state-box state-error">
          <p>{error}</p>
        </div>
      )}
      {!loading && !error && <OrdersTable orders={orders} />}
    </main>
  );
}
