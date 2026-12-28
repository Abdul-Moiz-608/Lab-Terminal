/**
 * QuickView - modal preview of a book with quantity + order action.
 * Ordering reuses the exact same flow as OrderForm (POST /api/orders
 * with customerId + bookId + quantity, server calculates the total,
 * success redirects to /orders). Esc / backdrop click closes.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import api from '../services/api';
import BookCover, { formatPrice, stockInfo } from './BookCover';

export default function QuickView() {
  const { quickViewBook: book, closeQuickView, toggleWishlist, isWishlisted, toast } = useShop();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const closeRef = useRef(null);

  // Reset per book + focus the close button for keyboard users.
  useEffect(() => {
    if (book) {
      setQuantity(1);
      setError('');
      closeRef.current?.focus();
    }
  }, [book]);

  useEffect(() => {
    if (!book) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') closeQuickView();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [book, closeQuickView]);

  if (!book) return null;

  const stock = stockInfo(book.stock);
  const qty = Math.max(1, Math.min(Number(quantity) || 1, Math.max(book.stock, 1)));

  async function handleOrder() {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.placeOrder({ customerId: user.id, bookId: book.id, quantity: qty });
      toast(`${res.message} Order #${res.data.id} — ${formatPrice(res.data.totalAmount)}`);
      closeQuickView();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeQuickView} role="presentation">
      <div
        className="modal quick-view"
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${book.title}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="modal-close"
          onClick={closeQuickView}
          aria-label="Close quick view"
        >
          ×
        </button>

        <div className="quick-view-layout">
          <div className="quick-view-cover">
            <BookCover book={book} size="large" />
          </div>

          <div className="quick-view-body">
            <span className="badge">{book.category}</span>
            <h2>{book.title}</h2>
            <p className="book-author">by {book.author}</p>
            <p className="details-price">{formatPrice(book.price)}</p>
            <p className={`stock ${stock.className}`}>{stock.label}</p>

            <div className="qty-stepper" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                max={book.stock}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                aria-label="Quantity"
              />
              <button
                type="button"
                onClick={() => setQuantity(Math.min(book.stock, qty + 1))}
                disabled={qty >= book.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
              <span className="qty-total">{formatPrice(Number(book.price) * qty)}</span>
            </div>

            {error && <p className="alert alert-error">{error}</p>}

            <div className="quick-view-actions">
              {user ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleOrder}
                  disabled={submitting || book.stock === 0}
                >
                  {book.stock === 0 ? 'Out of Stock' : submitting ? 'Placing order…' : 'Order Now'}
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: `/books/${book.id}` }}
                  className="btn btn-primary"
                  onClick={closeQuickView}
                >
                  Login to Order
                </Link>
              )}
              <button
                type="button"
                className={`btn btn-ghost ${isWishlisted(book.id) ? 'btn-wishlisted' : ''}`}
                onClick={() => toggleWishlist(book)}
                aria-pressed={isWishlisted(book.id)}
              >
                {isWishlisted(book.id) ? '♥ Saved' : '♡ Wishlist'}
              </button>
              <Link to={`/books/${book.id}`} className="btn btn-ghost" onClick={closeQuickView}>
                Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
