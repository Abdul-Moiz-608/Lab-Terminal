/**
 * Q5 + Q6 - Books page (route /books).
 * useState manages the search text, selected category, sort order,
 * price range, current page, books, loading and error. useEffect
 * re-fetches from the API whenever the search / category changes
 * (debounced so typing does not fire a request per keystroke).
 *
 * Search + category filtering happen on the server (Q4). Sorting
 * and the price-range filter are applied client-side over the
 * fetched catalogue (limit=100 via the existing API parameter),
 * and pagination then pages through that full filtered set - so
 * "Page 1 of 2" always describes the results you are looking at.
 */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import SearchBar, { CATEGORIES } from '../components/SearchBar';
import BookList from '../components/BookList';
import { formatPrice } from '../components/BookCover';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured (catalogue order)' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'title', label: 'Title: A to Z' },
  { value: 'stock', label: 'Stock: most available' },
];

export default function Books() {
  const [searchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  // Category cards on Home / Footer link here with ?category=...
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(null); // null = no price cap
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  // Keep the category in sync if the user arrives via a category link.
  useEffect(() => {
    const fromUrl = searchParams.get('category') || '';
    setCategory(fromUrl);
    setPage(1);
  }, [searchParams]);

  // Reset to the first page whenever the filters change.
  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }
  function handleCategoryChange(value) {
    setCategory(value);
    setPage(1);
  }
  function resetFilters() {
    setSearch('');
    setCategory('');
    setSort('featured');
    setMaxPrice(null);
    setInStockOnly(false);
    setPage(1);
  }

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .getBooks({ search, category, page: 1, limit: 100 })
        .then((res) => {
          setBooks(res.data);
          setError('');
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  // Price slider bounds come from the real fetched prices.
  const priceCeiling = useMemo(
    () => books.reduce((max, b) => Math.max(max, Number(b.price) || 0), 0),
    [books]
  );
  const effectiveMaxPrice = maxPrice === null ? priceCeiling : Math.min(maxPrice, priceCeiling);

  const visibleBooks = useMemo(() => {
    let result = books.filter((b) => Number(b.price) <= effectiveMaxPrice);
    if (inStockOnly) result = result.filter((b) => b.stock > 0);
    const sorted = [...result];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        sorted.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'stock':
        sorted.sort((a, b) => b.stock - a.stock);
        break;
      default:
        break; // featured = catalogue order from the API
    }
    return sorted;
  }, [books, effectiveMaxPrice, inStockOnly, sort]);

  const totalPages = Math.max(Math.ceil(visibleBooks.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, totalPages);
  const pageBooks = visibleBooks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtersActive =
    search || category || sort !== 'featured' || maxPrice !== null || inStockOnly;

  return (
    <main className="container page-top">
      <div className="section-head">
        <div>
          <p className="section-eyebrow">The catalogue</p>
          <h2>{category ? `${category} Books` : 'All Books'}</h2>
        </div>
        {!loading && !error && (
          <span className="results-count" aria-live="polite">
            {visibleBooks.length} book{visibleBooks.length === 1 ? '' : 's'} found
          </span>
        )}
      </div>

      <SearchBar
        search={search}
        onSearchChange={handleSearchChange}
        category={category}
        onCategoryChange={handleCategoryChange}
      />

      <div className="filter-bar">
        <div className="category-chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`chip ${category === '' ? 'chip-active' : ''}`}
            onClick={() => handleCategoryChange('')}
            aria-pressed={category === ''}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'chip-active' : ''}`}
              onClick={() => handleCategoryChange(category === cat ? '' : cat)}
              aria-pressed={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <label className="filter-control">
            Sort by
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort books"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {priceCeiling > 0 && (
            <label className="filter-control price-filter">
              Max price: <strong>{formatPrice(effectiveMaxPrice)}</strong>
              <input
                type="range"
                min="0"
                max={priceCeiling}
                step="100"
                value={effectiveMaxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Maximum price"
              />
            </label>
          )}

          <label className="filter-control filter-toggle">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setPage(1);
              }}
            />
            In stock only
          </label>

          {filtersActive && (
            <button type="button" className="btn btn-ghost btn-small" onClick={resetFilters}>
              Reset filters
            </button>
          )}
        </div>
      </div>

      <BookList
        books={pageBooks}
        loading={loading}
        error={error}
        onResetFilters={resetFilters}
      />

      {totalPages > 1 && !loading && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <span className="pagination-pages">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                className={`pagination-page ${pageNumber === safePage ? 'pagination-page-active' : ''}`}
                onClick={() => setPage(pageNumber)}
                aria-label={`Go to page ${pageNumber}`}
                aria-current={pageNumber === safePage ? 'page' : undefined}
              >
                {pageNumber}
              </button>
            ))}
          </span>
          <span>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}
    </main>
  );
}
