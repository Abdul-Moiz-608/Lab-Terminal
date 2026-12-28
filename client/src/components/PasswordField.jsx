/**
 * PasswordField - password input with show/hide toggle and an
 * optional hint / strength meter (used by Login and Register).
 */
import { useState } from 'react';

function strengthOf(password) {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score; // 0..5
}

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong', 'Excellent'];

export default function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
  showStrength = false,
  hint,
}) {
  const [visible, setVisible] = useState(false);
  const strength = strengthOf(value);

  return (
    <label className="field">
      {label}
      <span className="password-wrap">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </span>
      {showStrength && value.length > 0 && (
        <span className="strength" aria-live="polite">
          <span className="strength-bar">
            <span
              className={`strength-fill strength-${strength}`}
              style={{ width: `${(strength / 5) * 100}%` }}
            />
          </span>
          <span className="strength-label">
            {STRENGTH_LABELS[strength]}
            {value.length < 6 ? ' — at least 6 characters' : ''}
          </span>
        </span>
      )}
      {hint && !showStrength && <span className="field-hint">{hint}</span>}
    </label>
  );
}
