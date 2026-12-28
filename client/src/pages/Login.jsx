/**
 * Q2 - Login page (route /login): email + password form.
 * Credentials are verified against PostgreSQL by the server; on
 * success a session cookie is set and we redirect with useNavigate
 * (back to the page the user came from, or /orders).
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import AuthShell from '../components/AuthShell';
import PasswordField from '../components/PasswordField';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useShop();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast(`Welcome back, ${user.name}`);
      navigate(location.state?.from || '/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail, demoPassword) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to order books and view your orders."
      onSubmit={handleSubmit}
    >
      <label className="field">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        {touched && email && !emailValid && (
          <span className="field-hint field-hint-error">
            That email does not look complete yet.
          </span>
        )}
      </label>

      <PasswordField
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Your password"
        autoComplete="current-password"
      />

      {error && <p className="alert alert-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting && <span className="btn-spinner" aria-hidden="true" />}
        {submitting ? 'Logging in…' : 'Login'}
      </button>

      <p className="auth-switch">
        New here? <Link to="/register">Create an account</Link>
      </p>

      <div className="auth-demo">
        <p>Demo accounts (seeded) — tap to fill:</p>
        <div className="auth-demo-actions">
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => fillDemo('admin@bookstore.com', 'Admin@123')}
          >
            Admin demo
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => fillDemo('ali@example.com', 'Customer@123')}
          >
            Customer demo
          </button>
        </div>
        <p className="auth-demo-text">
          Admin: admin@bookstore.com / Admin@123 · Customer: ali@example.com /
          Customer@123
        </p>
      </div>
    </AuthShell>
  );
}
