/**
 * Admin book management (route /admin/books).
 * Only admins reach this page (route guard in App.jsx) AND the API
 * itself rejects non-admin writes with 403 (isAdmin middleware),
 * so book management is protected on both sides (Q2).
 *
 * Enhancements: stat cards from real catalogue data, local search,
 * low-stock highlighting, cover thumbnails and a confirm-delete
 * modal (replacing window.confirm). All CRUD controls preserved.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api';
import BookCover, { formatPrice, stockInfo } from '../components/BookCover';
import ConfirmModal from '../components/ConfirmModal';
import StatCounter from '../components/StatCounter';
import { CATEGORIES } from '../components/SearchBar';
import { useShop } from '../context/ShopContext';

const EMPTY_FORM = { title: '', author: '', category: 'Programming', price: '', stock: '' };

export default function AdminBooks() {
  const { toast } = useShop();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef(null);

  async function loadBooks() {
    setLoading(true);
    try {
      const res = await api.getBooks({ page: 1, limit: 100 });
      setBooks(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  const stats = useMemo(
    () => ({
      titles: books.length,
      copies: books.reduce((sum, b) => sum + (b.stock || 0), 0),
      categories: new Set(books.map((b) => b.category)).size,
      lowStock: books.filter((b) => b.stock <= 5).length,
      inventoryValue: books.reduce((sum, b) => sum + Number(b.price) * (b.stock || 0), 0),
    }),
    [books]
  );

  const visibleBooks = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query)
    );
  }, [books, filter]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(book) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      price: book.price,
      stock: book.stock,
    });
    setMessage('');
    setError('');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);
    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };
    try {
      const res = editingId
        ? await api.updateBook(editingId, payload)
        : await api.createBook(payload);
      setMessage(res.message);
      toast(res.message);
      cancelEdit();
      await loadBooks();
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setMessage('');
    setError('');
    try {
      const res = await api.deleteBook(pendingDelete.id);
      setMessage(res.message);
      toast(res.message);
      if (editingId === pendingDelete.id) cancelEdit();
      setPendingDelete(null);
      await loadBooks();
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="container page-top">
      <div className="section-head">
        <div>
          <p className="section-eyebrow">Admin control room</p>
          <h2>Manage Books (Admin)</h2>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value"><StatCounter value={stats.titles} /></span>
          <span className="stat-label">Titles</span>
        </div>
        <div className="stat-card">
          <span className="stat-value"><StatCounter value={stats.copies} /></span>
          <span className="stat-label">Copies in stock</span>
        </div>
        <div className="stat-card">
          <span className="stat-value"><StatCounter value={stats.categories} /></span>
          <span className="stat-label">Categories</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatPrice(stats.inventoryValue)}</span>
          <span className="stat-label">
            Inventory value{stats.lowStock > 0 ? ` · ${stats.lowStock} low-stock` : ''}
          </span>
        </div>
      </div>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <form ref={formRef} className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? `Edit Book #${editingId}` : 'Add a New Book'}</h3>
        <div className="admin-form-grid">
          <label className="field">
            Title
            <input value={form.title} onChange={(e) => updateField('title', e.target.value)} required />
          </label>
          <label className="field">
            Author
            <input value={form.author} onChange={(e) => updateField('author', e.target.value)} required />
          </label>
          <label className="field">
            Category
            <input
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              list="admin-categories"
              required
            />
            <datalist id="admin-categories">
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </label>
          <label className="field">
            Price (Rs.)
            <input
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              required
            />
          </label>
          <label className="field">
            Stock
            <input
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) => updateField('stock', e.target.value)}
              required
            />
          </label>
        </div>
        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting && <span className="btn-spinner" aria-hidden="true" />}
            {submitting ? 'Saving…' : editingId ? 'Update Book' : 'Add Book'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-toolbar">
        <h3>
          Catalogue{' '}
          <span className="muted">
            ({visibleBooks.length} of {books.length})
          </span>
        </h3>
        <input
          type="search"
          className="admin-filter"
          placeholder="Filter by title, author or category…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter books"
        />
      </div>

      {loading ? (
        <div className="state-box">
          <div className="spinner" aria-label="Loading books" />
          <p>Loading books…</p>
        </div>
      ) : books.length === 0 ? (
        <div className="state-box">
          <p>No books in the store yet. Add the first one above.</p>
        </div>
      ) : visibleBooks.length === 0 ? (
        <div className="state-box">
          <p>No books match “{filter}”.</p>
          <button type="button" className="btn btn-ghost" onClick={() => setFilter('')}>
            Clear filter
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleBooks.map((book) => {
                const stock = stockInfo(book.stock);
                return (
                  <tr key={book.id} className={book.stock <= 5 ? 'row-low-stock' : ''}>
                    <td>{book.id}</td>
                    <td>
                      <div className="table-book-cell">
                        <BookCover book={book} size="mini" />
                        <span>{book.title}</span>
                      </div>
                    </td>
                    <td>{book.author}</td>
                    <td>
                      <span className="badge">{book.category}</span>
                    </td>
                    <td>{formatPrice(book.price)}</td>
                    <td>
                      <span className={`stock ${stock.className}`}>{stock.label}</span>
                    </td>
                    <td className="table-actions">
                      <button type="button" className="btn btn-ghost btn-small" onClick={() => startEdit(book)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-small"
                        onClick={() => setPendingDelete(book)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete this book?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" by ${pendingDelete.author} will be removed from the catalogue. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Book"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}
