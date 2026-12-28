/** 404 page for unknown React Router paths - animated lost book. */
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="container page-top">
      <div className="state-box not-found">
        <div className="not-found-book" aria-hidden="true">
          <span className="not-found-page not-found-page-left" />
          <span className="not-found-page not-found-page-right" />
          <span className="not-found-spine" />
        </div>
        <h2>
          <span className="not-found-code">404</span> — Page not found
        </h2>
        <p>This shelf is empty. The page you are looking for does not exist.</p>
        <div className="hero-actions">
          <Link to="/" className="btn btn-primary">Go Home</Link>
          <Link to="/books" className="btn btn-ghost">Browse Books</Link>
        </div>
      </div>
    </main>
  );
}
