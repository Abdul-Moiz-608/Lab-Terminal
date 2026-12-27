/**
 * Q5 - SearchBar component.
 * Controlled input: the search text lives in the parent's useState
 * and is passed down through props (value + onChange), together
 * with a category dropdown for filtering.
 */
const CATEGORIES = ['Programming', 'Fiction', 'Science', 'History', 'Business'];

export default function SearchBar({ search, onSearchChange, category, onCategoryChange }) {
  return (
    <div className="search-bar">
      <input
        type="search"
        className="search-input"
        placeholder="Search books by title…"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search books by title"
      />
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
