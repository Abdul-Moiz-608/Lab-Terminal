/**
 * Q6 - API service: every call from React to the Express backend
 * goes through this one helper.
 *
 * credentials: 'include' is essential - it tells the browser to
 * send the express-session cookie with each request, which is how
 * the server knows who is logged in (Q2). The API base URL can be
 * changed through client/.env (VITE_API_URL).
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on http://localhost:5000?');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    // Surface the server's own message (Q6: success/error from server).
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return payload;
}

export const api = {
  // Books (Q4 REST API)
  getBooks: ({ search = '', category = '', page = 1, limit = 8 } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    return request(`/api/books?${params.toString()}`);
  },
  getBook: (id) => request(`/api/books/${id}`),
  createBook: (book) =>
    request('/api/books', { method: 'POST', body: JSON.stringify(book) }),
  updateBook: (id, book) =>
    request(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(book) }),
  deleteBook: (id) => request(`/api/books/${id}`, { method: 'DELETE' }),

  // Auth (Q2)
  register: (data) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  // Orders (Q1/Q6)
  placeOrder: (data) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
  myOrders: () => request('/api/orders'),
  allOrders: () => request('/api/orders/all'),
  // Admin: confirm / ship / deliver / cancel an order.
  updateOrderStatus: (id, status) =>
    request(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export default api;
