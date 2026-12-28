/**
 * Admin view of all customer orders (route /admin/orders).
 * Scenario: "Admin manages books and views customer orders."
 * The API endpoint GET /api/orders/all is admin-only (403 otherwise).
 *
 * Enhancements: stat cards (orders, revenue, pending, customers)
 * computed from the real orders data, status filter chips and
 * order cards with status timelines.
 *
 * Order management: each order card carries the admin's next
 * action - Confirm Order (Pending), Mark as Shipped (Confirmed),
 * Mark as Delivered (Shipped), plus Cancel Order while the order
 * is Pending/Confirmed. Updates go through the admin-only
 * PATCH /api/orders/:id/status endpoint; the list, stats and
 * filter counts refresh in place, and the customer's My Orders
 * timeline shows the new status on their next visit.
 */
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { OrderCard } from './Orders';
import { formatPrice } from '../components/BookCover';
import StatCounter from '../components/StatCounter';
import ConfirmModal from '../components/ConfirmModal';
import { useShop } from '../context/ShopContext';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

// The one obvious next step for each status (mirrors the server rules).
const NEXT_ACTION = {
  Pending: { status: 'Confirmed', label: '✓ Confirm Order' },
  Confirmed: { status: 'Shipped', label: 'Mark as Shipped' },
  Shipped: { status: 'Delivered', label: 'Mark as Delivered' },
};
const CANCELLABLE = ['Pending', 'Confirmed'];

export default function AdminOrders() {
  const { toast } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState({}); // orderId -> message
  const [cancelTarget, setCancelTarget] = useState(null);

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

  async function changeStatus(order, status) {
    setUpdatingId(order.id);
    setActionError((prev) => ({ ...prev, [order.id]: '' }));
    try {
      const res = await api.updateOrderStatus(order.id, status);
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: res.data.status } : o))
      );
      toast(res.message);
      setCancelTarget(null);
    } catch (err) {
      setActionError((prev) => ({ ...prev, [order.id]: err.message }));
      toast(err.message, 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  function orderActions(order) {
    const next = NEXT_ACTION[order.status];
    const busy = updatingId === order.id;
    return (
      <div className="order-actions">
        {next ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => changeStatus(order, next.status)}
            aria-label={`${next.label.replace('✓ ', '')} #${order.id}`}
          >
            {busy && <span className="btn-spinner" aria-hidden="true" />}
            {busy ? 'Updating…' : next.label}
          </button>
        ) : (
          <span className="order-action-note">
            {order.status === 'Delivered'
              ? '✓ Delivered — order complete'
              : '✕ Cancelled — stock restored'}
          </span>
        )}
        {CANCELLABLE.includes(order.status) && (
          <button
            type="button"
            className="btn btn-ghost btn-cancel-order"
            disabled={busy}
            onClick={() => setCancelTarget(order)}
            aria-label={`Cancel order #${order.id}`}
          >
            Cancel Order
          </button>
        )}
        {actionError[order.id] && (
          <p className="alert alert-error order-action-error" role="alert">
            {actionError[order.id]}
          </p>
        )}
      </div>
    );
  }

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
                <OrderCard
                  key={order.id}
                  order={order}
                  showCustomer
                  index={index}
                  actions={orderActions(order)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={cancelTarget ? `Cancel Order #${cancelTarget.id}?` : 'Cancel order?'}
        message="The order will be marked Cancelled and its books will go back into stock. This cannot be undone."
        confirmLabel="Yes, Cancel Order"
        busy={Boolean(cancelTarget) && updatingId === cancelTarget.id}
        busyLabel="Cancelling…"
        onConfirm={() => cancelTarget && changeStatus(cancelTarget, 'Cancelled')}
        onCancel={() => setCancelTarget(null)}
      />
    </main>
  );
}
