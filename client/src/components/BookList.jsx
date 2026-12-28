/**
 * Q5 - BookList component.
 * Receives an array of books through props and renders one
 * BookCard per book using Array.map(). Also handles the
 * loading (skeleton cards) / error / empty states so every
 * data screen behaves the same way.
 */
import BookCard from './BookCard';
import BookGridSkeleton from './Skeleton';

export default function BookList({ books, loading, error, onResetFilters, skeletonCount = 8 }) {
  if (loading) {
    return <BookGridSkeleton count={skeletonCount} />;
  }

  if (error) {
    return (
      <div className="state-box state-error">
        <p>{error}</p>
      </div>
    );
  }

  if (!books || books.length === 0) {
    return (
      <div className="state-box empty-state">
        <svg
          className="empty-illustration"
          viewBox="0 0 120 90"
          role="img"
          aria-label="Empty bookshelf illustration"
        >
          <rect x="8" y="70" width="104" height="6" rx="2" className="empty-shelf" />
          <rect x="18" y="34" width="10" height="36" rx="2" className="empty-book empty-book-1" />
          <rect x="31" y="28" width="10" height="42" rx="2" className="empty-book empty-book-2" />
          <rect x="44" y="38" width="10" height="32" rx="2" className="empty-book empty-book-3" />
          <circle cx="88" cy="42" r="14" className="empty-lens" />
          <line x1="98" y1="53" x2="110" y2="66" className="empty-lens-handle" />
        </svg>
        <h3>No books found</h3>
        <p>Try a different search, category or price range.</p>
        {onResetFilters && (
          <button type="button" className="btn btn-primary" onClick={onResetFilters}>
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book, index) => (
        <BookCard key={book.id} book={book} index={index} />
      ))}
    </div>
  );
}
