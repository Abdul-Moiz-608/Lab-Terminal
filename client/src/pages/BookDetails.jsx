/**
 * Q6 - Book details page (route /books/:id).
 * useParams reads the book id from the URL; useEffect fetches that
 * book; the OrderForm beside it places the order.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import OrderForm from '../components/OrderForm';
import { formatPrice } from '../components/BookCard';

export default function BookDetails() {
  const { id } = useParams(); // Q6: book id from the URL
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .getBook(id)
      .then((res) => setBook(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="container">
        <div className="state-box">
          <div className="spinner" aria-label="Loading book" />
          <p>Loading book details…</p>
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="container">
        <div className="state-box state-error">
          <p>{error || 'Book not found.'}</p>
          <Link to="/books" className="btn btn-primary">Back to Books</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <Link to="/books" className="section-link">← Back to all books</Link>
      <div className="details-layout">
        <section className="details-card">
          <span className="badge">{book.category}</span>
          <h1>{book.title}</h1>
          <p className="book-author">by {book.author}</p>
          <p className="details-price">{formatPrice(book.price)}</p>
          <p className={book.stock > 0 ? 'stock stock-in' : 'stock stock-out'}>
            {book.stock > 0 ? `${book.stock} copie(s) in stock` : 'Out of stock'}
          </p>
          <p className="details-text">
            Order before stock runs out. Your order total is calculated and
            confirmed by the server, and stock is reserved the moment your
            order is placed.
          </p>
        </section>
        <OrderForm book={book} />
      </div>
    </main>
  );
}
