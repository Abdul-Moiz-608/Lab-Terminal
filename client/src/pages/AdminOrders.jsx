/**
 * Admin view of all customer orders (route /admin/orders).
 * Scenario: "Admin manages books and views customer orders."
 * The API endpoint GET /api/orders/all is admin-only (403 otherwise).
 *
 * Enhancements: stat cards (orders, revenue, pending, customers)
 * computed from the real orders data, status filter chips and
 * order cards with status timelines.
 */
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { OrderCard } from './Orders';
import { formatPrice } from '../components/BookCover';
import StatCounter from '../components/StatCounter';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    api
      .allOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(
    () => ({
      count: orders.length,
      revenue: orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
      pending: orders.filter((o) => o.status === 'Pending').length,
      customers: new Set(orders.map((o) => o.customerId)).size,
    }),
    [orders]
  );

  const visibleOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <main className="container page-top">
      <div className="section-head">
        <div>
          <p className="section-eyebrow">Admin control room</p>
          <h2>All Customer Orders (Admin)</h2>
        </div>
      </div>

      {!loading && !error && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value"><StatCounter value={stats.count} /></span>
            <span className="stat-label">Total orders</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{formatPrice(stats.revenue)}</span>
            <span className="stat-label">Revenue (excl. cancelled)</span>
          </div>
          <div className="stat-card">
            <span className="stat-value"><StatCounter value={stats.pending} /></span>
            <span className="stat-label">Pending orders</span>
          </div>
          <div className="stat-card">
            <span className="stat-value"><StatCounter value={stats.customers} /></span>
            <span className="stat-label">Customers who ordered</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="state-box">
          <div className="spinner" aria-label="Loading orders" />
          <p>Loading orders…</p>
        </div>
      )}
      {!loading && error && (
        <div className="state-box state-error">
          <p>{error}</p>
        </div>
      )}
      {!loading && !error && orders.length === 0 && (
        <div className="state-box">
          <p>No customer orders yet.</p>
        </div>
      )}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className="category-chips" role="group" aria-label="Filter orders by status">
            {STATUS_FILTERS.map((status) => {
              const count =
                status === 'All'
                  ? orders.length
                  : orders.filter((o) => o.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  className={`chip ${statusFilter === status ? 'chip-active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={statusFilter === status}
                >
                  {status} ({count})
                </button>
              );
            })}
          </div>

          {visibleOrders.length === 0 ? (
            <div className="state-box">
              <p>No {statusFilter.toLowerCase()} orders.</p>
            </div>
          ) : (
            <div className="order-cards">
              {visibleOrders.map((order, index) => (
                <OrderCard key={order.id} order={order} showCustomer index={index} />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
