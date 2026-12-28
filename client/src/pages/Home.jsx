/**
 * Q6 - Home page (route /).
 * useEffect fetches the catalogue from the API when the page
 * loads; useState holds the books, loading and error states.
 *
 * The landing is a 3D "entering a library" scene (LibraryEntrance);
 * below it, every number shown (book count, categories, stock) is
 * derived from the real API response - nothing is invented.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BookList from '../components/BookList';
import LibraryEntrance from '../components/LibraryEntrance';
import Reveal from '../components/Reveal';
import StatCounter from '../components/StatCounter';
import { CATEGORIES } from '../components/SearchBar';
import { coverGradient } from '../components/BookCover';
import { loadRecentlyViewedIds } from '../context/ShopContext';

const CATEGORY_BLURBS = {
  Programming: 'Code, craft and clean architecture',
  Fiction: 'Stories that stay with you',
  Science: 'How the universe works',
  History: 'The past, beautifully told',
  Business: 'Ideas for work and life',
};

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Browse the shelves',
    text: 'Search by title, filter by category and check live stock before you order.',
  },
  {
    step: '2',
    title: 'Create your account',
    text: 'Register in seconds. Your password is bcrypt-hashed and your session is kept secure.',
  },
  {
    step: '3',
    title: 'Order & track',
    text: 'Place an order and follow it from Pending to Delivered on your orders page.',
  },
];

const FEATURES = [
  {
    title: 'Live stock, real totals',
    text: 'Stock is reserved the moment you order and the total is always calculated by the server from the database.',
  },
  {
    title: 'Save favourites',
    text: 'Tap the heart on any book to keep a wishlist on this device, ready when you are.',
  },
  {
    title: 'Secure by design',
    text: 'Helmet headers, strict CORS, login rate limiting and parameterized Sequelize queries protect every request.',
  },
  {
    title: 'Admin control room',
    text: 'Admins add, edit and remove books and view every customer order from a dedicated dashboard.',
  },
];

export default function Home() {
  const [books, setBooks] = useState([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // One catalogue fetch powers the hero spines, stats, category
    // counts, featured row and recently-viewed section.
    api
      .getBooks({ page: 1, limit: 100 })
      .then((res) => {
        setBooks(res.data);
        setTotalBooks(res.pagination?.totalBooks ?? res.data.length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const categories = new Set(books.map((b) => b.category));
    return {
      titles: totalBooks,
      categories: categories.size,
      copiesInStock: books.reduce((sum, b) => sum + (b.stock || 0), 0),
      availableTitles: books.filter((b) => b.stock > 0).length,
    };
  }, [books, totalBooks]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    books.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return counts;
  }, [books]);

  const featured = books.slice(0, 4);

  const recentlyViewed = useMemo(() => {
    const ids = loadRecentlyViewedIds();
    return ids
      .map((id) => books.find((b) => b.id === id))
      .filter(Boolean)
      .slice(0, 4);
  }, [books]);

  return (
    <main>
      <LibraryEntrance books={books} />

      <div id="store-sections">
        {/* Animated counters from real catalogue data */}
        <section className="container stats-section" aria-label="Store statistics">
          <Reveal className="stats-grid">
            <div className="stat-card">
              <span className="stat-value"><StatCounter value={stats.titles} /></span>
              <span className="stat-label">Titles in the catalogue</span>
            </div>
            <div className="stat-card">
              <span className="stat-value"><StatCounter value={stats.categories} /></span>
              <span className="stat-label">Categories to explore</span>
            </div>
            <div className="stat-card">
              <span className="stat-value"><StatCounter value={stats.copiesInStock} /></span>
              <span className="stat-label">Copies in stock right now</span>
            </div>
            <div className="stat-card">
              <span className="stat-value"><StatCounter value={stats.availableTitles} /></span>
              <span className="stat-label">Titles ready to order</span>
            </div>
          </Reveal>
        </section>

        {/* Category showcase */}
        <section className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="section-eyebrow">Browse by shelf</p>
                <h2>Explore Categories</h2>
              </div>
              <Link to="/books" className="section-link">View all books →</Link>
            </div>
          </Reveal>
          <div className="category-grid">
            {CATEGORIES.map((cat, i) => (
              <Reveal key={cat} delay={i * 70}>
                <Link
                  to={`/books?category=${encodeURIComponent(cat)}`}
                  className="category-card"
                  style={{ background: coverGradient(cat) }}
                >
                  <span className="category-card-name">{cat}</span>
                  <span className="category-card-blurb">{CATEGORY_BLURBS[cat]}</span>
                  <span className="category-card-count">
                    {loading
                      ? '…'
                      : `${categoryCounts[cat] || 0} title${(categoryCounts[cat] || 0) === 1 ? '' : 's'}`}
                  </span>
                  <span className="category-card-arrow" aria-hidden="true">→</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Featured books */}
        <section className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="section-eyebrow">From the front shelf</p>
                <h2>Featured Books</h2>
              </div>
              <Link to="/books" className="section-link">View all books →</Link>
            </div>
          </Reveal>
          <BookList books={featured} loading={loading} error={error} skeletonCount={4} />
        </section>

        {/* Recently viewed (saved on this device) */}
        {recentlyViewed.length > 0 && (
          <section className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <p className="section-eyebrow">Pick up where you left off</p>
                  <h2>Recently Viewed</h2>
                </div>
              </div>
            </Reveal>
            <BookList books={recentlyViewed} loading={false} error="" />
          </section>
        )}

        {/* How it works */}
        <section className="container">
          <Reveal>
            <div className="section-head section-head-center">
              <div>
                <p className="section-eyebrow">Simple by design</p>
                <h2>How BookHaven Works</h2>
              </div>
            </div>
          </Reveal>
          <div className="steps-grid">
            {HOW_IT_WORKS.map((item, i) => (
              <Reveal key={item.step} delay={i * 110}>
                <article className="step-card">
                  <span className="step-number">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="container">
          <Reveal>
            <div className="section-head section-head-center">
              <div>
                <p className="section-eyebrow">Built like a real store</p>
                <h2>Why Readers Stay</h2>
              </div>
            </div>
          </Reveal>
          <div className="features-grid">
            {FEATURES.map((feature, i) => (
              <Reveal key={feature.title} delay={(i % 2) * 110}>
                <article className="feature-card">
                  <span className="feature-icon" aria-hidden="true">✦</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="container">
          <Reveal>
            <div className="cta-banner">
              <div className="cta-glow" aria-hidden="true" />
              <h2>Your next chapter starts here</h2>
              <p>
                Create a free account, save your favourites and order from live
                stock in seconds.
              </p>
              <div className="hero-actions">
                <Link to="/register" className="btn btn-gold btn-large">Create Account</Link>
                <Link to="/books" className="btn btn-glass btn-large">Browse Books</Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </main>
  );
}
