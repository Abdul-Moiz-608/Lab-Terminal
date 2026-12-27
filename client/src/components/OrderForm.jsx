/**
 * Q5 + Q6 - OrderForm component.
 * Collects the quantity and the customer's order details with
 * useState, then POSTs the order to the Express backend. The
 * success/error message shown comes from the server response, and
 * after a successful order useNavigate redirects to /orders.
 *
 * Note: only bookId + quantity are sent. The price and total are
 * calculated on the server from the database (Q7) - the total
 * shown here is just a preview for the customer.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatPrice } from './BookCard';

export default function OrderForm({ book }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="order-form state-box">
        <p>Please log in to place an order.</p>
        <Link to="/login" state={{ from: `/books/${book.id}` }} className="btn btn-primary">
          Login to Order
        </Link>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError('Quantity must be a positive whole number.');
      return;
    }
    if (qty > book.stock) {
      setError(`Only ${book.stock} copie(s) available in stock.`);
      return;
    }

    setSubmitting(true);
    try {
      // Q6: POST the order from React to Express.
      const res = await api.placeOrder({
        customerId: user.id,
        bookId: book.id,
        quantity: qty,
      });
      setMessage(
        `${res.message} Order #${res.data.id} — total ${formatPrice(res.data.totalAmount)}. Redirecting to your orders…`
      );
      // Q6: redirect after a successful order.
      setTimeout(() => navigate('/orders'), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <h3>Place Your Order</h3>

      <label>
        Your name
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
        />
      </label>

      <label>
        Email
        <input
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          required
        />
      </label>

      <label>
        Delivery address
        <input
          type="text"
          placeholder="House, street, city"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
      </label>

      <label>
        Quantity
        <input
          type="number"
          min="1"
          max={book.stock}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
      </label>

      <p className="order-total">
        Total: <strong>{formatPrice(Number(book.price) * (Number(quantity) || 0))}</strong>
        <span className="order-total-note"> (confirmed by the server)</span>
      </p>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={submitting || book.stock === 0}
      >
        {book.stock === 0 ? 'Out of Stock' : submitting ? 'Placing order…' : 'Place Order'}
      </button>
    </form>
  );
}
