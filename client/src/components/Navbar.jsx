/**
 * Q5 - Navbar component.
 * Shows navigation links; admin links only appear for admins and
 * Login/Register swap to the user's name + Logout when signed in.
 */
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark">B</span>
        Book<span className="brand-accent">Haven</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/books">Books</NavLink>
        {user && <NavLink to="/orders">My Orders</NavLink>}
        {isAdmin && <NavLink to="/admin/books">Manage Books</NavLink>}
        {isAdmin && <NavLink to="/admin/orders">All Orders</NavLink>}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="nav-user">
              {user.name}
              {isAdmin && <span className="badge badge-admin">Admin</span>}
            </span>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
