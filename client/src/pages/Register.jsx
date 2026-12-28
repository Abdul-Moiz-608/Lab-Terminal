/**
 * Registration page (route /register): customers create accounts
 * (scenario). The server bcrypt-hashes the password and starts a
 * session immediately, so the new customer lands on /books.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import AuthShell from '../components/AuthShell';
import PasswordField from '../components/PasswordField';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useShop();
  const navigate = useNavigate();

  const [name, setName] = useState('');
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
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await register(name, email, password);
      toast(`Account created — welcome to BookHaven, ${user.name}`);
      navigate('/books');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join BookHaven to order books in seconds."
      onSubmit={handleSubmit}
    >
      <label className="field">
        Full name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="name"
          required
        />
      </label>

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
        label="Password (at least 6 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Choose a password"
        autoComplete="new-password"
        minLength={6}
        showStrength
      />

      {error && <p className="alert alert-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting && <span className="btn-spinner" aria-hidden="true" />}
        {submitting ? 'Creating account…' : 'Register'}
      </button>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>
      <p className="auth-demo-text">
        Your password is bcrypt-hashed before it is stored — never kept as plain text.
      </p>
    </AuthShell>
  );
}
