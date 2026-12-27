/**
 * Q5 - BookCard component.
 * Receives one book object through props and displays its title,
 * author, price and category. The cover art is generated with CSS
 * (a gradient chosen from the category), so the app needs no
 * external images and works fully offline.
 */
import { Link } from 'react-router-dom';

const CATEGORY_GRADIENTS = {
  Programming: 'linear-gradient(150deg, #0f766e, #134e4a)',
  Fiction: 'linear-gradient(150deg, #b45309, #7c2d12)',
  Science: 'linear-gradient(150deg, #1d4ed8, #172554)',
  History: 'linear-gradient(150deg, #92400e, #451a03)',
  Business: 'linear-gradient(150deg, #6d28d9, #2e1065)',
};

export function formatPrice(price) {
  return `Rs. ${Number(price).toLocaleString('en-PK')}`;
}

export default function BookCard({ book }) {
  const coverStyle = {
    background:
      CATEGORY_GRADIENTS[book.category] ||
      'linear-gradient(150deg, #334155, #0f172a)',
  };

  return (
    <article className="book-card">
      <div className="book-cover" style={coverStyle}>
        <span className="book-cover-category">{book.category}</span>
        <h3 className="book-cover-title">{book.title}</h3>
        <p className="book-cover-author">{book.author}</p>
      </div>
      <div className="book-card-body">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-meta">
          <span className="badge">{book.category}</span>
          <span className={book.stock > 0 ? 'stock stock-in' : 'stock stock-out'}>
            {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
          </span>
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
