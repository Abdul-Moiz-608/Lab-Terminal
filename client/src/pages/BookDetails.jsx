/**
 * Q6 - Book details page (route /books/:id).
 * useParams reads the book id from the URL; useEffect fetches that
 * book (and related books from the same category); the OrderForm
 * beside it places the order. Viewing a book records it in the
 * recently-viewed list saved on this device.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import OrderForm from '../components/OrderForm';
import BookList from '../components/BookList';
import BookCover, { formatPrice, stockInfo } from '../components/BookCover';
import Reveal from '../components/Reveal';
import { recordRecentlyViewed, useShop } from '../context/ShopContext';

export default function BookDetails() {
  const { id } = useParams(); // Q6: book id from the URL
  const { toggleWishlist, isWishlisted } = useShop();
  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setRelated([]);
    api
      .getBook(id)
      .then((res) => {
        setBook(res.data);
        setError('');
        recordRecentlyViewed(res.data.id);
        // Related books: same category from the real API, excluding this one.
        return api.getBooks({ category: res.data.category, page: 1, limit: 8 });
      })
      .then((res) => {
        if (res) setRelated(res.data.filter((b) => String(b.id) !== String(id)).slice(0, 4));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="container page-top">
        <div className="details-layout">
          <div className="skeleton skeleton-details-cover" aria-hidden="true" />
          <div>
            <div className="skeleton skeleton-line skeleton-line-title" />
            <div className="skeleton skeleton-line skeleton-line-short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
        </div>
        <p className="muted" role="status">Loading book details…</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="container page-top">
        <div className="state-box state-error">
          <p>{error || 'Book not found.'}</p>
          <Link to="/books" className="btn btn-primary">Back to Books</Link>
        </div>
      </main>
    );
  }

  const stock = stockInfo(book.stock);
  const saved = isWishlisted(book.id);
  // Stock bar is scaled against a full shelf of 30 copies.
  const stockPercent = Math.min(100, Math.round((book.stock / 30) * 100));

  return (
    <main className="container page-top">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link to="/books">Books</Link>
        <span aria-hidden="true">›</span>
        <Link to={`/books?category=${encodeURIComponent(book.category)}`}>{book.category}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{book.title}</span>
      </nav>

      <div className="details-layout">
        <div className="details-cover-wrap">
          <BookCover book={book} size="large" />
          <span className="details-cover-shadow" aria-hidden="true" />
        </div>

        <section className="details-card">
          <span className="badge">{book.category}</span>
          <h1>{book.title}</h1>
          <p className="book-author">by {book.author}</p>
          <p className="details-price">{formatPrice(book.price)}</p>

          <div className="stock-meter">
            <div className="stock-meter-head">
              <span className={`stock ${stock.className}`}>{stock.label}</span>
              <span className="muted">
                {book.stock > 0 ? `${book.stock} copie(s) on the shelf` : 'Restock pending'}
              </span>
            </div>
            <div
              className="stock-bar"
              role="progressbar"
              aria-valuenow={book.stock}
              aria-valuemin="0"
              aria-valuemax="30"
              aria-label={`Stock level: ${book.stock} copies`}
            >
              <span
                className={`stock-bar-fill ${stock.className}`}
                style={{ width: `${stockPercent}%` }}
              />
            </div>
          </div>

          <p className="details-text">
            Order before stock runs out. Your order total is calculated and
            confirmed by the server, and stock is reserved the moment your
            order is placed.
          </p>

          <div className="details-actions">
            <button
              type="button"
              className={`btn btn-ghost ${saved ? 'btn-wishlisted' : ''}`}
              onClick={() => toggleWishlist(book)}
              aria-pressed={saved}
            >
              {saved ? '♥ Saved to Wishlist' : '♡ Add to Wishlist'}
            </button>
            <Link to="/books" className="btn btn-ghost">← Back to all books</Link>
          </div>

          <ul className="details-perks">
            <li>Server-confirmed price &amp; total</li>
            <li>Stock reserved instantly on order</li>
            <li>Track it on your orders page</li>
          </ul>
        </section>

        <OrderForm book={book} />
      </div>

      {related.length > 0 && (
        <section className="related-section">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="section-eyebrow">Same shelf</p>
                <h2>More {book.category} Books</h2>
              </div>
              <Link
                to={`/books?category=${encodeURIComponent(book.category)}`}
                className="section-link"
              >
                View category →
              </Link>
            </div>
          </Reveal>
          <BookList books={related} loading={false} error="" />
        </section>
      )}
    </main>
  );
}
