/**
 * BookCover - CSS-generated book cover art.
 * A gradient chosen from the book's category plus a spine highlight
 * and decorative frame, so the app needs no external images and
 * works fully offline. Reused by BookCard, BookDetails, QuickView,
 * Orders and the wishlist drawer.
 */

const CATEGORY_GRADIENTS = {
  Programming: 'linear-gradient(155deg, #14b8a6 0%, #0f766e 45%, #042f2e 100%)',
  Fiction: 'linear-gradient(155deg, #f59e0b 0%, #b45309 48%, #451a03 100%)',
  Science: 'linear-gradient(155deg, #38bdf8 0%, #1d4ed8 50%, #0b1030 100%)',
  History: 'linear-gradient(155deg, #d97706 0%, #92400e 50%, #2a1203 100%)',
  Business: 'linear-gradient(155deg, #a78bfa 0%, #6d28d9 52%, #1e0a45 100%)',
};

export function coverGradient(category) {
  return CATEGORY_GRADIENTS[category] || 'linear-gradient(155deg, #64748b, #0f172a)';
}

export function formatPrice(price) {
  return `Rs. ${Number(price).toLocaleString('en-PK')}`;
}

/** Stock label derived from the real stock count (never invented). */
export function stockInfo(stock) {
  if (stock <= 0) return { label: 'Out of stock', className: 'stock-out' };
  if (stock <= 5) return { label: `Low stock · ${stock} left`, className: 'stock-low' };
  return { label: `${stock} in stock`, className: 'stock-in' };
}

export default function BookCover({ book, size = 'card' }) {
  return (
    <div
      className={`book-cover book-cover-${size}`}
      style={{ background: coverGradient(book.category) }}
      aria-hidden="true"
    >
      <span className="book-cover-frame" />
      <span className="book-cover-category">{book.category}</span>
      <span className="book-cover-title">{book.title}</span>
      <span className="book-cover-rule" />
      <span className="book-cover-author">{book.author}</span>
      <span className="book-cover-shine" />
    </div>
  );
}
