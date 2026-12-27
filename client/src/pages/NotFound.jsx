/** 404 page for unknown React Router paths. */
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="container">
      <div className="state-box">
        <h2>404 — Page not found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">Go Home</Link>
      </div>
    </main>
  );
}
