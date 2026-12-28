/**
 * Q5 - Navbar component.
 * Sticky glass navbar that shrinks on scroll, animated active-link
 * underline, wishlist button with count badge, dark/light theme
 * toggle and a mobile hamburger menu. Admin links only appear for
 * admins; Login/Register swap to the user's name + Logout when
 * signed in (same behaviour as before).
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { wishlist, setWishlistOpen, toast } = useShop();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    toast('You have been logged out', 'info');
    navigate('/');
  }

  const links = (
    <>
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/books">Books</NavLink>
      {user && <NavLink to="/orders">My Orders</NavLink>}
      {isAdmin && <NavLink to="/admin/books">Manage Books</NavLink>}
      {isAdmin && <NavLink to="/admin/orders">All Orders</NavLink>}
    </>
  );

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/" className="brand" aria-label="BookHaven home">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-book" />
          </span>
          Book<span className="brand-accent">Haven</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {links}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setWishlistOpen(true)}
            aria-label={`Open wishlist, ${wishlist.length} saved book(s)`}
          >
            <span aria-hidden="true">{wishlist.length > 0 ? '♥' : '♡'}</span>
            {wishlist.length > 0 && (
              <span key={wishlist.length} className="nav-badge">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={theme === 'dark'}
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              {theme === 'dark' ? '☀' : '☾'}
            </span>
          </button>

          {user ? (
            <>
              <span className="nav-user">
                <span className="nav-avatar" aria-hidden="true">
                  {user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="nav-user-name">{user.name}</span>
                {isAdmin && <span className="badge badge-admin">Admin</span>}
              </span>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost nav-auth">Login</Link>
              <Link to="/register" className="btn btn-primary nav-auth">Register</Link>
            </>
          )}

          <button
            type="button"
            className={`icon-btn nav-hamburger ${menuOpen ? 'nav-hamburger-open' : ''}`}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav
        className={`nav-mobile ${menuOpen ? 'nav-mobile-open' : ''}`}
        aria-label="Mobile navigation"
      >
        {links}
        {!user && (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
