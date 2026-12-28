/** Q5 - Footer component: brand, quick links, category links, project note. */
import { Link } from 'react-router-dom';
import { CATEGORIES } from './SearchBar';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-col footer-brand-col">
          <p className="footer-brand">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-book" />
            </span>
            Book<span className="brand-accent">Haven</span>
          </p>
          <p className="footer-text">
            Online Bookstore Management System — browse live stock, save
            favourites and order in seconds.
          </p>
          <p className="footer-stack">
            React · Node.js · Express · PostgreSQL · Sequelize
          </p>
        </div>

        <nav className="footer-col" aria-label="Footer navigation">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/books">Browse Books</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </nav>

        <nav className="footer-col" aria-label="Book categories">
          <h3>Categories</h3>
          {CATEGORIES.map((cat) => (
            <Link key={cat} to={`/books?category=${encodeURIComponent(cat)}`}>
              {cat}
            </Link>
          ))}
        </nav>

        <div className="footer-col">
          <h3>About this project</h3>
          <p className="footer-text">
            Web Technologies (CSC336) — Lab Terminal Project. Session
            authentication, REST APIs, Sequelize associations and web
            security, all in one bookstore.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>BookHaven — Online Bookstore Management System</p>
        <p className="footer-text">Prices and stock are confirmed by the server at order time.</p>
      </div>
    </footer>
  );
}
