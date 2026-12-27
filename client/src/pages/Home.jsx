/**
 * Q6 - Home page (route /).
 * useEffect fetches featured books from the API when the page
 * loads; useState holds the books, loading and error states.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BookList from '../components/BookList';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getBooks({ page: 1, limit: 4 })
      .then((res) => setBooks(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <p className="hero-eyebrow">Online Bookstore Management System</p>
          <h1>
            Find your next <span className="hero-accent">great read</span>
          </h1>
          <p className="hero-text">
            Browse programming, fiction, science, history and business titles,
            check live stock, and place your order in seconds.
          </p>
          <div className="hero-actions">
            <Link to="/books" className="btn btn-primary btn-large">Browse Books</Link>
            <Link to="/register" className="btn btn-ghost-light btn-large">Create Account</Link>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="section-head">
          <h2>Featured Books</h2>
          <Link to="/books" className="section-link">View all books →</Link>
        </div>
        <BookList books={books} loading={loading} error={error} />
      </section>
    </main>
  );
}
