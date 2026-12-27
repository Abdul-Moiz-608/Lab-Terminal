/**
 * Q5 + Q6 - Books page (route /books).
 * useState manages the search text, selected category, current
 * page, books, loading and error. useEffect re-fetches from the
 * API whenever the search / category / page changes (debounced
 * slightly so typing does not fire a request per keystroke).
 */
import { useEffect, useState } from 'react';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import BookList from '../components/BookList';

const PAGE_SIZE = 8;

export default function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Reset to the first page whenever the filters change.
  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }
  function handleCategoryChange(value) {
    setCategory(value);
    setPage(1);
  }

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .getBooks({ search, category, page, limit: PAGE_SIZE })
        .then((res) => {
          setBooks(res.data);
          setTotalPages(res.pagination.totalPages);
          setError('');
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category, page]);

  return (
    <main className="container">
      <div className="section-head">
        <h2>All Books</h2>
      </div>

      <SearchBar
        search={search}
        onSearchChange={handleSearchChange}
        category={category}
        onCategoryChange={handleCategoryChange}
      />

      <BookList books={books} loading={loading} error={error} />

      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </main>
  );
}
