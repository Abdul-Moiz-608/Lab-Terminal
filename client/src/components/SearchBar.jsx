/**
 * Q5 - SearchBar component.
 * Controlled input: the search text lives in the parent's useState
 * and is passed down through props (value + onChange), together
 * with a category dropdown for filtering. Enhancements: clear
 * button, "/" keyboard shortcut to focus, search icon.
 */
import { useEffect, useRef } from 'react';

export const CATEGORIES = ['Programming', 'Fiction', 'Science', 'History', 'Business'];

export default function SearchBar({ search, onSearchChange, category, onCategoryChange }) {
  const inputRef = useRef(null);

  // Press "/" anywhere (outside a form field) to jump to search.
  useEffect(() => {
    function onKeyDown(event) {
      const tag = document.activeElement?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (event.key === '/' && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="search-bar">
      <div className="search-field">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </svg>
        </span>
        <input
          ref={inputRef}
          type="search"
          className="search-input"
          placeholder="Search books by title…  ( press / )"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label="Search books by title"
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              onSearchChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      <select
        className="search-select"
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
        aria-label="Filter by category"
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  );
}
