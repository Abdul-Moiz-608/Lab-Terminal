/**
 * Q5 - BookList component.
 * Receives an array of books through props and renders one
 * BookCard per book using Array.map(). Also handles the
 * loading / error / empty states so every data screen behaves
 * the same way.
 */
import BookCard from './BookCard';

export default function BookList({ books, loading, error }) {
  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" aria-label="Loading books" />
        <p>Loading books…</p>
      </div>
    );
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
      <div className="state-box">
        <p>No books found. Try a different search or category.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
