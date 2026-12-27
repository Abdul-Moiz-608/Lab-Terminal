/**
 * Admin book management (route /admin/books).
 * Only admins reach this page (route guard in App.jsx) AND the API
 * itself rejects non-admin writes with 403 (isAdmin middleware),
 * so book management is protected on both sides (Q2).
 */
import { useEffect, useState } from 'react';
import api from '../services/api';
import { formatPrice } from '../components/BookCard';

const EMPTY_FORM = { title: '', author: '', category: 'Programming', price: '', stock: '' };

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
      cancelEdit();
      await loadBooks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(book) {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    setMessage('');
    setError('');
    try {
      const res = await api.deleteBook(book.id);
      setMessage(res.message);
      if (editingId === book.id) cancelEdit();
      await loadBooks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <div className="section-head">
        <h2>Manage Books (Admin)</h2>
      </div>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? `Edit Book #${editingId}` : 'Add a New Book'}</h3>
        <div className="admin-form-grid">
          <label>
            Title
            <input value={form.title} onChange={(e) => updateField('title', e.target.value)} required />
          </label>
          <label>
            Author
            <input value={form.author} onChange={(e) => updateField('author', e.target.value)} required />
          </label>
          <label>
            Category
            <input value={form.category} onChange={(e) => updateField('category', e.target.value)} required />
          </label>
          <label>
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
          <label>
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
            {submitting ? 'Saving…' : editingId ? 'Update Book' : 'Add Book'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <div className="state-box">
          <div className="spinner" aria-label="Loading books" />
          <p>Loading books…</p>
        </div>
      ) : books.length === 0 ? (
        <div className="state-box">
          <p>No books in the store yet. Add the first one above.</p>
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
              {books.map((book) => (
                <tr key={book.id}>
                  <td>{book.id}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>{formatPrice(book.price)}</td>
                  <td>{book.stock}</td>
                  <td className="table-actions">
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => startEdit(book)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-small" onClick={() => handleDelete(book)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
