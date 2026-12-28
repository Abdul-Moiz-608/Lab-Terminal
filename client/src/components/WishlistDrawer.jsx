/**
 * WishlistDrawer - slide-in panel listing books saved on this
 * device (localStorage via ShopContext). Esc / backdrop closes.
 */
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import BookCover, { formatPrice, stockInfo } from './BookCover';

export default function WishlistDrawer() {
  const { wishlist, wishlistOpen, setWishlistOpen, toggleWishlist, clearWishlist, openQuickView } =
    useShop();

  useEffect(() => {
    if (!wishlistOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setWishlistOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [wishlistOpen, setWishlistOpen]);

  if (!wishlistOpen) return null;

  const total = wishlist.reduce((sum, b) => sum + Number(b.price), 0);

  return (
    <div className="drawer-backdrop" onClick={() => setWishlistOpen(false)} role="presentation">
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your wishlist"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2>
            Your Wishlist{' '}
            <span className="drawer-count">{wishlist.length}</span>
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
          >
            ×
          </button>
        </div>
        <p className="muted drawer-note">Saved on this device.</p>

        {wishlist.length === 0 ? (
          <div className="state-box">
            <p className="empty-heart" aria-hidden="true">♡</p>
            <p>No saved books yet. Tap the heart on any book to save it here.</p>
            <Link to="/books" className="btn btn-primary" onClick={() => setWishlistOpen(false)}>
              Browse Books
            </Link>
          </div>
        ) : (
          <>
            <ul className="wishlist-items">
              {wishlist.map((book) => {
                const stock = stockInfo(book.stock);
                return (
                  <li key={book.id} className="wishlist-item">
                    <BookCover book={book} size="thumb" />
                    <div className="wishlist-item-body">
                      <Link
                        to={`/books/${book.id}`}
                        className="wishlist-item-title"
                        onClick={() => setWishlistOpen(false)}
                      >
                        {book.title}
                      </Link>
                      <span className="muted">by {book.author}</span>
                      <span className={`stock ${stock.className}`}>{stock.label}</span>
                      <span className="book-price">{formatPrice(book.price)}</span>
                    </div>
                    <div className="wishlist-item-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-small"
                        onClick={() => {
                          setWishlistOpen(false);
                          openQuickView(book);
                        }}
                      >
                        Order
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() => toggleWishlist(book)}
                        aria-label={`Remove ${book.title} from wishlist`}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="drawer-foot">
              <p>
                Total if you order one of each: <strong>{formatPrice(total)}</strong>
              </p>
              <button type="button" className="btn btn-ghost btn-small" onClick={clearWishlist}>
                Clear wishlist
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
