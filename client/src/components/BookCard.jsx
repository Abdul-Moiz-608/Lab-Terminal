/**
 * Q5 - BookCard component.
 * Receives one book object through props and displays its title,
 * author, price and category. Enhancements: 3D tilt on hover
 * (mouse-tracked), shine sweep, real stock badge, wishlist heart
 * and a quick-view button. Cover art is CSS-generated (BookCover),
 * so no external images are needed.
 */
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import BookCover, { formatPrice, stockInfo } from './BookCover';

export { formatPrice };

export default function BookCard({ book, index = 0 }) {
  const { toggleWishlist, isWishlisted, openQuickView } = useShop();
  const cardRef = useRef(null);
  const stock = stockInfo(book.stock);
  const saved = isWishlisted(book.id);

  // Subtle 3D tilt following the mouse (transform only, cheap).
  function handleMouseMove(event) {
    const card = cardRef.current;
    if (!card || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
  }

  function handleMouseLeave() {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  }

  return (
    <article
      ref={cardRef}
      className="book-card"
      style={{ animationDelay: `${Math.min(index, 11) * 60}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="book-card-cover-wrap">
        <Link to={`/books/${book.id}`} aria-label={`View ${book.title}`}>
          <BookCover book={book} />
        </Link>
        <span className={`stock-badge ${stock.className}`}>{stock.label}</span>
        <button
          type="button"
          className={`wishlist-btn ${saved ? 'wishlist-btn-saved' : ''}`}
          onClick={() => toggleWishlist(book)}
          aria-label={saved ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
          aria-pressed={saved}
        >
          <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        </button>
        <button
          type="button"
          className="quick-view-btn"
          onClick={() => openQuickView(book)}
          aria-label={`Quick view ${book.title}`}
        >
          Quick View
        </button>
      </div>

      <div className="book-card-body">
        <h3 className="book-title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-meta">
          <span className="badge">{book.category}</span>
          <span className={`stock ${stock.className}`}>{stock.label}</span>
        </div>
        <div className="book-card-footer">
          <span className="book-price">{formatPrice(book.price)}</span>
          <Link to={`/books/${book.id}`} className="btn btn-primary btn-small">
            View &amp; Order
          </Link>
        </div>
      </div>
    </article>
  );
}
