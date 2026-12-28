# 📚 BookHaven — Online Bookstore Management System

**Web Technologies (CSC336) — Lab Terminal Project**
COMSATS University Islamabad, Attock Campus · BS (AI)

A complete, fully working online bookstore built with **React + Node.js + Express + PostgreSQL + Sequelize**:

- Customers register, log in, browse/search books, place orders and view their order history.
- Only the **admin** can add, update and delete books, and can view every customer's orders.
- Passwords are bcrypt-hashed, sessions are server-side, stock is decremented transactionally, and order totals are always calculated on the server from database prices.

---

## 1. How to Run (Step by Step — Windows / VS Code)

You need **Node.js** (https://nodejs.org) and **PostgreSQL** (https://www.postgresql.org/download/windows/) installed. During PostgreSQL installation you set a password for the `postgres` user — remember it, you need it in Step 3.

### Step 1 — Open the project and install dependencies

Open the project folder in VS Code, open a terminal (`` Ctrl + ` ``) and run:

```powershell
npm run install:all
```

This installs the backend (`server/`) and frontend (`client/`) packages.

### Step 2 — Create the databases

Open **pgAdmin** (installed with PostgreSQL), connect to your local server, right-click **Databases → Create → Database**, and create two databases:

| Database name    | Used for                    |
| ---------------- | --------------------------- |
| `bookstore_db`   | the actual application      |
| `bookstore_test` | the automated tests (optional but recommended) |

> Prefer SQL? In pgAdmin's Query Tool run: `CREATE DATABASE bookstore_db;` and `CREATE DATABASE bookstore_test;`

### Step 3 — Configure the backend environment

In the `server/` folder, copy **`.env.example`** and rename the copy to **`.env`**, then edit it:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bookstore_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password
SESSION_SECRET=any-long-random-string-you-like
CLIENT_URL=http://localhost:5173
```

Replace `your_postgres_password` with the password you set when installing PostgreSQL. **Never commit `.env` to GitHub** — it is already listed in `.gitignore`.

### Step 4 — Seed demo data (customers + books)

```powershell
npm run seed
```

You should see `Seed complete: 3 new customer(s), 8 new book(s) inserted.`
Re-running the seed is safe — existing data is detected and skipped, nothing is duplicated or wiped.
To start completely fresh (drop all tables and re-seed): `$env:SEED_RESET="true"; npm run seed`

### Step 5 — Start the backend (Terminal 1)

```powershell
npm run dev:server
```

You should see:

```
Connected to PostgreSQL successfully.
Database tables are ready.
Bookstore server running at http://localhost:5000
```

### Step 6 — Start the frontend (Terminal 2)

Open a **second** terminal in VS Code (the `+` button in the terminal panel) and run:

```powershell
npm run dev:client
```

Then open **http://localhost:5173** in your browser. 🎉

### Step 7 — Log in with a demo account

| Role     | Email               | Password       |
| -------- | ------------------- | -------------- |
| Admin    | `admin@bookstore.com` | `Admin@123`    |
| Customer | `ali@example.com`     | `Customer@123` |
| Customer | `sara@example.com`    | `Customer@123` |

These are local demo credentials for the lab only. In the database only their **bcrypt hashes** are stored.

### Run the automated tests (optional)

With PostgreSQL running and `bookstore_test` created (Step 2):

```powershell
npm test
```

The suite resets/seeds the test database and verifies every requirement (routes, auth, roles, orders, stock, security headers, CORS, rate limiting) against real PostgreSQL.

---

## 2. Project Structure

```
Lab-Terminal/
├── package.json            # convenience scripts (install:all, seed, dev:server, dev:client, test)
├── server/                 # Node.js + Express + Sequelize backend (CommonJS)
│   ├── .env.example        # copy to .env and fill in your values
│   ├── src/
│   │   ├── server.js       # entry point: connect DB, sync tables, listen
│   │   ├── app.js          # Express app: helmet, CORS, logger, session, routes
│   │   ├── config/
│   │   │   └── database.js # Sequelize → PostgreSQL connection
│   │   ├── models/         # Customer, Book, Order, OrderItem + associations (index.js)
│   │   ├── middleware/     # logger (Q1), auth isAuthenticated/isAdmin (Q2),
│   │   │                   # rateLimit (Q7), errorHandler
│   │   ├── controllers/    # bookController, authController, orderController
│   │   ├── routes/         # basicRoutes (Q1), bookRoutes, authRoutes, orderRoutes
│   │   └── seed/           # seedData.js + seed.js (npm run seed)
│   └── tests/
│       └── api.test.js     # node:test + supertest integration tests
└── client/                 # React frontend (Vite)
    ├── index.html
    └── src/
        ├── main.jsx        # ReactDOM + BrowserRouter + AuthProvider
        ├── App.jsx         # React Router routes + Protected/Admin route guards
        ├── index.css       # all styling (CSS-generated book covers, no external images)
        ├── services/api.js # fetch wrapper (credentials: 'include' for the session cookie)
        ├── context/        # AuthContext, ThemeContext (dark/light), ShopContext
        │                   # (wishlist, quick view, toasts)
        ├── components/     # Q5: Navbar, BookCard, BookList, SearchBar, OrderForm, Footer
        │                   # + LibraryEntrance (3D landing), QuickView, WishlistDrawer,
        │                   #   BookCover, Reveal, StatCounter, Skeleton, ConfirmModal…
        └── pages/          # Home, Books, BookDetails, Orders, Login, Register,
                            # AdminBooks, AdminOrders, NotFound
```

**Frontend experience:** the home page opens with a pure-CSS **3D library entrance** — bookshelves receding in perspective, a glowing arched doorway whose doors swing open as the camera zooms through ("Enter the Library"), mouse parallax and floating dust particles. Below it: animated counters and category cards computed from the real catalogue, featured/recently-viewed books, and scroll-reveal sections. The store adds dark/light themes, a wishlist drawer and quick-view ordering (saved on this device), category chips + sorting + price filter, skeleton loading, order status timelines, admin stat cards with a confirm-delete modal, and toast notifications — all with **zero extra npm packages** and full `prefers-reduced-motion` support, so updating is just `git pull` + restart the client.

**Architecture:** the React app (port 5173) talks to the Express REST API (port 5000) over JSON. Express routes delegate to controllers; controllers use Sequelize models; Sequelize generates parameterized SQL for PostgreSQL. Login state lives in a server-side `express-session`; the browser only holds an `httpOnly` cookie, sent on every API call via `credentials: 'include'`.

---

## 3. Requirement Mapping (Q1–Q7)

| Question | Requirement | Where it is implemented |
| -------- | ----------- | ----------------------- |
| **Q1** Express basics | `GET /` welcome · `GET /books` all books JSON · `GET /books/:id` · `GET /search?category=Programming` · `POST /orders` with `customerId, bookId, quantity` · middleware logging method + URL | `server/src/routes/basicRoutes.js`, `server/src/middleware/logger.js` (registered in `app.js`) |
| **Q2** Auth & sessions | Login form (email + password) verified against PostgreSQL · `express-session` after login · `isAuthenticated` protects dashboard/orders · `isAdmin` restricts book management · logout destroys session · registration · admin views customer orders | `server/src/controllers/authController.js`, `server/src/middleware/auth.js`, `server/src/routes/authRoutes.js`; `client/src/pages/Login.jsx`, `Register.jsx`, `AdminOrders.jsx` |
| **Q3** Sequelize models | `Customer(id,name,email unique,password,role)`, `Book(id,title,author,category,price,stock)`, `Order(id,customerId FK,orderDate,totalAmount,status)`, `OrderItem(id,orderId FK,bookId FK,quantity,price)` · associations Customer–Order–OrderItem–Book · validation (email/price/stock) · seed 3 customers (1 admin) + 8 books · all orders of a customer via associations | `server/src/models/*.js`, `server/src/seed/`, `getOrdersByCustomerId` in `server/src/controllers/orderController.js` |
| **Q4** REST API | `GET/POST /api/books`, `GET/PUT/DELETE /api/books/:id` · Express Router · separate book controller · search by title · category filter · pagination `page`+`limit` · consistent `{success, message, data}` JSON · 200/201/400/401/403/404/409 | `server/src/routes/bookRoutes.js`, `server/src/controllers/bookController.js` |
| **Q5** React components | `Navbar`, `BookCard` (title/author/price/category), `BookList` (`.map()`), `SearchBar`, `OrderForm` (quantity + customer details), `Footer` · props for book data · `useState` for search & order form | `client/src/components/*.jsx` |
| **Q6** Hooks, routing, API | `useEffect` fetch on load · `useState` books/loading/error · routes `/`, `/books`, `/books/:id`, `/orders` (+ `/login`, `/register`, `/admin/*`) · `useParams` book id · `useNavigate` redirect after order · POST order React → Express · server success/error message | `client/src/App.jsx`, `client/src/pages/*.jsx`, `client/src/services/api.js` |
| **Q7** Security | bcryptjs hashing + `bcrypt.compare` · Helmet headers · CORS only `http://localhost:5173` (credentials) · login rate limit 5 / 10 min · Sequelize parameterized queries · order input validation (positive quantity, stock check, transactional stock decrement, server-side total) · XSS-safe output (see §5) | `server/src/app.js`, `server/src/middleware/rateLimit.js`, `authController.js`, `orderController.js` |

---

## 4. API Reference

All responses use one shape: `{ "success": true|false, "message": "...", "data": ... }`
(list endpoints also include a `pagination` object). Book prices are in PKR (Rs.).

### Q1 basic routes

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/` | — | Welcome message |
| GET | `/books` | — | All books |
| GET | `/books/:id` | — | One book (404 if missing) |
| GET | `/search?category=Programming` | — | Books by category (400 without `category`) |
| POST | `/orders` | Customer | Place order `{ customerId, bookId, quantity }` → 201 |

### Auth (Q2)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| POST | `/api/auth/register` | — | `{ name, email, password }` → 201 (409 duplicate email, 400 invalid) |
| POST | `/api/auth/login` | — | `{ email, password }` → session cookie (401 wrong credentials, 429 rate-limited) |
| POST | `/api/auth/logout` | — | Destroys the session |
| GET | `/api/auth/me` | Customer | Currently logged-in customer (401 if not) |

### Books REST API (Q4)

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/api/books?search=&category=&page=1&limit=8` | — | List with title search, category filter, pagination |
| GET | `/api/books/:id` | — | One book |
| POST | `/api/books` | **Admin** | Create book → 201 (401 anonymous, 403 customer, 400 invalid) |
| PUT | `/api/books/:id` | **Admin** | Update book (404 if missing) |
| DELETE | `/api/books/:id` | **Admin** | Delete book (404 if missing) |

### Orders

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| POST | `/api/orders` | Customer | Place order `{ bookId, quantity }` → 201 (400 invalid/over stock, 404 unknown book) |
| GET | `/api/orders` | Customer | My orders with items + book details |
| GET | `/api/orders/customer/:customerId` | Self/Admin | All orders of a particular customer (Q3 associations) |
| GET | `/api/orders/all` | **Admin** | Every customer's orders |
| PATCH | `/api/orders/:id/status` | **Admin** | Update order status `{ status }`: Pending → Confirmed → Shipped → Delivered, or Cancelled from Pending/Confirmed (stock restored). 400 invalid/backward transition, 404 unknown order |

**Example — place an order (after logging in so the session cookie exists):**

```json
POST /orders
{ "customerId": 2, "bookId": 2, "quantity": 2 }
```

```json
201 Created
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "id": 1, "customerId": 2, "totalAmount": 6998, "status": "Pending",
    "items": [{ "bookId": 2, "bookTitle": "Clean Code", "quantity": 2, "price": 3499 }]
  }
}
```

---

## 5. Security (Q7)

- **Password hashing** — passwords are hashed with `bcryptjs` (`bcrypt.hash`, 10 salt rounds) before storage and verified with `bcrypt.compare` at login. Plain passwords are never stored or returned by the API.
- **Helmet** — sets secure HTTP headers (`X-Content-Type-Options: nosniff`, frame protection, HSTS, …) on every response.
- **CORS** — only `http://localhost:5173` (the React app) may call the API from a browser, with `credentials: true` so the session cookie works. Other origins are not reflected.
- **Rate limiting** — login is limited to **5 attempts per 10 minutes** per IP (successful logins don't count), slowing brute-force attacks. Excess attempts get HTTP 429.
- **SQL injection** — every query goes through Sequelize model methods, which send user input as **bound parameters**, never string-concatenated SQL. A search like `' OR '1'='1` simply matches no books (covered by a test).
- **Input validation before orders** — quantity must be a positive integer, the book must exist, quantity must not exceed stock, and a customer can only order for their own account. The order row, order item and stock decrement happen in **one database transaction** with the book row locked, so stock can never go negative or half-update. The **total is computed on the server from the database price** — any price/total sent by the client is ignored.
- **Session cookie** — `httpOnly` (browser JavaScript cannot read it), `sameSite: 'lax'`, signed with `SESSION_SECRET` from `.env`. Set `secure: true` behind HTTPS in production.
- **XSS (safe output handling)** — the API returns JSON only, never HTML built from user input. On the frontend, React **escapes every value rendered in JSX by default** (`{book.title}` etc.), so a book titled `<script>alert(1)</script>` is displayed as harmless text. This codebase never uses `dangerouslySetInnerHTML`. Combined with input validation on the server (length/format/range checks before anything is stored) and Helmet's headers, stored/reflected XSS is prevented.
- **Secrets** — database password and session secret live only in `server/.env` (git-ignored); the repo contains `.env.example` with placeholder values.

---

## 6. Troubleshooting

| Problem | Fix |
| ------- | --- |
| `Failed to start the server` / connection refused | PostgreSQL service isn't running — start it from Windows Services, or open pgAdmin and connect once. Check `DB_HOST/DB_PORT` in `server/.env`. |
| `password authentication failed for user "postgres"` | `DB_PASSWORD` in `server/.env` doesn't match the password set during PostgreSQL installation. |
| `database "bookstore_db" does not exist` | Create it in pgAdmin (Step 2). Sequelize creates the **tables**, but the database itself must exist first. |
| Frontend loads but books fail / "Cannot reach the server" | The backend isn't running — start it with `npm run dev:server` and check http://localhost:5000/ in the browser. |
| Login works but refresh logs me out / orders say 401 | Make sure you open the app at **http://localhost:5173** (not `127.0.0.1:5173`) — CORS/session cookies are configured for `localhost`. |
| `EADDRINUSE: port 5000` | Another process uses port 5000. Stop it, or change `PORT` in `server/.env` (and set `VITE_API_URL` in `client/.env` to match). |
| Tests fail to connect | Create the `bookstore_test` database (Step 2) — tests never touch your dev data. |
| Want a clean slate | `$env:SEED_RESET="true"; npm run seed` drops and recreates all tables with fresh demo data. |
| `Cannot find native binding` / `@rolldown/binding-win32-x64-msvc` when starting the client | Known npm bug with optional native dependencies (npm/cli#4828): the Windows binding was skipped during install. The client already lists the Windows bindings as explicit `optionalDependencies`; if an older `node_modules` is still broken, delete `client/node_modules` and `client/package-lock.json`, then run `npm install --prefix client` and `npm run dev:client` again. |

---

## 7. Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Frontend | React 19, React Router 7, Vite |
| Backend | Node.js, Express 5, express-session |
| Database | PostgreSQL, Sequelize ORM |
| Security | bcryptjs, Helmet, CORS, express-rate-limit |
| Tests | Node's built-in test runner (`node:test`) + Supertest, real PostgreSQL |
