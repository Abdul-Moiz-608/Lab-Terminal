/**
 * Q6 - React Router setup.
 * Routes:
 *   /              Home (3D library entrance + store sections)
 *   /books         Books list (search + category + pagination)
 *   /books/:id     Book details + order form
 *   /orders        Customer dashboard (login required)
 *   /login         Login form
 *   /register      Registration form
 *   /admin/books   Book management (admin only)
 *   /admin/orders  All customer orders (admin only)
 *
 * Global overlays (wishlist drawer, quick view, toasts, back-to-top)
 * live here so they work on every route. Route changes get a short
 * fade/slide page transition and scroll back to the top.
 */
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import QuickView from './components/QuickView';
import Toasts from './components/Toasts';
import WishlistDrawer from './components/WishlistDrawer';
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetails from './pages/BookDetails';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminBooks from './pages/AdminBooks';
import AdminOrders from './pages/AdminOrders';
import NotFound from './pages/NotFound';
import { useAuth } from './context/AuthContext';

/** Route guard mirroring the server's isAuthenticated (Q2). */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="state-box"><p>Checking your session…</p></div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

/** Route guard mirroring the server's isAdmin (Q2). */
function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="state-box"><p>Checking your session…</p></div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!isAdmin) {
    return (
      <main className="container page-top">
        <div className="state-box state-error">
          <p>Access denied. Only admins can view this page.</p>
        </div>
      </main>
    );
  }
  return children;
}

export default function App() {
  const location = useLocation();

  // New page = start at the top (like a real navigation).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-body">
        <div key={location.pathname} className="page-enter">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/books" element={<Books />} />
            <Route path="/books/:id" element={<BookDetails />} />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/admin/books"
              element={
                <AdminRoute>
                  <AdminBooks />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <AdminRoute>
                  <AdminOrders />
                </AdminRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
      <Footer />
      <WishlistDrawer />
      <QuickView />
      <Toasts />
      <BackToTop />
    </div>
  );
}
