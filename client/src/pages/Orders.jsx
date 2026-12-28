/**
 * Q6 - Orders page (route /orders): the customer dashboard.
 * Protected route - only a logged-in customer reaches it, and the
 * API only ever returns that customer's own orders (Q2).
 *
 * Customers see order cards with a status timeline; the admin
 * "All Orders" page reuses OrdersTable (with customer column).
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BookCover, { formatPrice } from '../components/BookCover';
import Reveal from '../components/Reveal';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export function statusClass(status) {
  return `badge-status badge-status-${String(status || '').toLowerCase()}`;
}

function StatusTimeline({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="status-timeline status-timeline-cancelled">
        <span className="status-dot status-dot-cancelled" aria-hidden="true">×</span>
        <span>Cancelled</span>
      </div>
    );
  }
  const currentIndex = Math.max(STATUS_STEPS.indexOf(status), 0);
  return (
    <ol className="status-timeline" aria-label={`Order status: ${status}`}>
      {STATUS_STEPS.map((step, i) => (
        <li
          key={step}
          className={`status-step ${i < currentIndex ? 'status-step-done' : ''} ${
            i === currentIndex ? 'status-step-current' : ''
          }`}
          aria-current={i === currentIndex ? 'step' : undefined}
        >
          <span className="status-dot" aria-hidden="true">
            {i < currentIndex ? '✓' : i + 1}
          </span>
          <span className="status-step-label">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderCard({ order, showCustomer = false, index = 0, actions = null }) {
  const totalQty = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  return (
    <Reveal delay={Math.min(index, 6) * 70}>
      <article className="order-card">
        <div className="order-card-head">
          <div>
            <h3>Order #{order.id}</h3>
            <p className="muted">
              {new Date(order.orderDate).toLocaleDateString('en-PK', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
              {' · '}
              {totalQty} item{totalQty === 1 ? '' : 's'}
              {showCustomer && order.customer
                ? ` · ${order.customer.name} (${order.customer.email})`
                : ''}
            </p>
          </div>
          <div className="order-card-total">
            <span className={statusClass(order.status)}>{order.status}</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>
        </div>

        <ul className="order-items">
          {order.items?.map((item) => (
            <li key={item.id} className="order-item">
              {item.book ? (
                <BookCover book={item.book} size="thumb" />
              ) : (
                <span className="order-item-placeholder" aria-hidden="true">?</span>
              )}
              <div className="order-item-body">
                {item.book ? (
                  <Link to={`/books/${item.book.id}`} className="order-item-title">
                    {item.book.title}
                  </Link>
                ) : (
                  <span className="order-item-title">Book #{item.bookId}</span>
                )}
                <span className="muted">
                  {item.book?.author ? `by ${item.book.author} · ` : ''}
                  {formatPrice(item.price)} × {item.quantity}
                </span>
              </div>
              <span className="order-item-line-total">
                {formatPrice(Number(item.price) * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <StatusTimeline status={order.status} />

        {actions}
      </article>
    </Reveal>
  );
}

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
                  <div key={item.id} className="table-book-cell">
                    {item.book && <BookCover book={item.book} size="mini" />}
                    <span>{item.book?.title || `Book #${item.bookId}`}</span>
                  </div>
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
                <span className={statusClass(order.status)}>{order.status}</span>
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

  const summary = useMemo(
    () => ({
      count: orders.length,
      spent: orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
      active: orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length,
    }),
    [orders]
  );

  return (
    <main className="container page-top">
      <div className="section-head">
        <div>
          <p className="section-eyebrow">Customer dashboard</p>
          <h2>My Orders</h2>
        </div>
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
      {!loading && !error && orders.length === 0 && (
        <div className="state-box empty-state">
          <p className="empty-heart" aria-hidden="true">▤</p>
          <h3>No orders yet</h3>
          <p>Your placed orders will appear here with live status tracking.</p>
          <Link to="/books" className="btn btn-primary">Browse Books</Link>
        </div>
      )}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className="stats-grid stats-grid-3">
            <div className="stat-card">
              <span className="stat-value">{summary.count}</span>
              <span className="stat-label">Orders placed</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{summary.active}</span>
              <span className="stat-label">In progress</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{formatPrice(summary.spent)}</span>
              <span className="stat-label">Total spent</span>
            </div>
          </div>
          <div className="order-cards">
            {orders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
