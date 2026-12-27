/**
 * Admin view of all customer orders (route /admin/orders).
 * Scenario: "Admin manages books and views customer orders."
 * The API endpoint GET /api/orders/all is admin-only (403 otherwise).
 */
import { useEffect, useState } from 'react';
import api from '../services/api';
import { OrdersTable } from './Orders';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .allOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <div className="section-head">
        <h2>All Customer Orders (Admin)</h2>
      </div>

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
      {!loading && !error && <OrdersTable orders={orders} showCustomer />}
    </main>
  );
}
