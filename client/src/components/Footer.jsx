/** Q5 - Footer component. */
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">BookHaven</p>
          <p className="footer-text">
            Online Bookstore Management System — React, Node.js, Express,
            PostgreSQL &amp; Sequelize.
          </p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/books">Browse Books</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/login">Login</Link>
        </div>
        <p className="footer-text">Web Technologies (CSC336) — Lab Terminal Project</p>
      </div>
    </footer>
  );
}
