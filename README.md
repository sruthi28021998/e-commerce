# ShopHub – Role-Based E-Commerce Platform

A full-stack e-commerce web app with role-based access (Admin, Sales Person, User), Cloudinary image uploads, Razorpay test payments, and live deployment.

- **Live Frontend (Vercel):** <https://e-commerce-steel-sigma.vercel.app>
- **Live Backend (Render):** <https://backend-8smf.onrender.com>
- **GitHub Repository:** <https://github.com/sruthi28021998/e-commerce.git>

> Note: the backend is on Render's free tier, so the first request after inactivity can take 30–60 seconds to wake up.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT + bcrypt password hashing |
| Image Upload | Cloudinary (direct upload, only the URL is stored) |
| Payments | Razorpay (Test Mode) |
| Deployment | Render (backend), Vercel (frontend) |

---

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Sales Person | sales@example.com | Sales@123 |
| User | user@example.com | User@123 |

**Razorpay test payment:** use Mastercard `5267 3181 8797 5449`, any future expiry, any CVV, and any OTP (e.g. `123456`). Or choose UPI and enter `success@razorpay`. No real money is charged.

---

## Screenshots

- [Home – Product Grid](screenshots/home.png)
- [User Orders](screenshots/orders.png)
- [Admin Dashboard](screenshots/admin.png)
- [Cart](screenshots/cart.png)
---

## Roles & Permissions

| Role | Permissions |
|---|---|
| **Admin** | Manage all products, manage users and their roles, view and update all orders, view sales stats |
| **Sales Person** | Add, edit and delete only their own products; view orders containing their products |
| **User** | Browse, search and filter products; manage wishlist and cart; pay; view own order history |

Permissions are enforced **on the backend** with `protect` and `authorize(...roles)` middleware. A restricted action returns `403 Forbidden` even if the UI button is hidden. Sales Person ownership is checked on every product update and delete.

---

## Project Structure

```
ecommerce-platform/
├── backend/
│   ├── config/        db.js, cloudinary.js
│   ├── middleware/    auth.js (JWT + role guards), upload.js (multer memory storage)
│   ├── models/        User, Product, Cart, Wishlist, Order
│   ├── routes/        auth, products, cart, wishlist, payment, orders, users
│   ├── seed.js        creates the 3 role accounts and sample products
│   └── server.js
└── frontend/
    └── src/
        ├── context/   AuthContext, StoreContext
        ├── components/ Navbar, ProductCard
        └── pages/     Auth, Products, ProductForm, ManageProducts, Cart, Wishlist, Orders, Admin
```

---

## Setup & Installation

**Prerequisites:** Node.js 18+, Git, a MongoDB Atlas cluster, a Cloudinary account, and Razorpay test keys.

```bash
git clone https://github.com/<username>/ecommerce-platform.git
cd ecommerce-platform
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run seed             # creates the 3 role accounts + sample products
npm run dev              # runs on http://localhost:5000
```

**Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev              # runs on http://localhost:5173
```

---

## Environment Variables

**backend/.env.example**
```
PORT=5000
MONGO_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**frontend/.env.example**
```
VITE_API_URL=http://localhost:5000/api
```

---

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/products` (search, category, minPrice, maxPrice) | Public |
| GET | `/api/products/categories`, `/api/products/:id` | Public |
| GET | `/api/products/manage` | Admin, Sales |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | Admin (any), Sales (own only) |
| GET / POST / PUT / DELETE | `/api/cart` | User |
| GET / POST / DELETE | `/api/wishlist` | User |
| POST | `/api/payment/create-order`, `/api/payment/verify` | User |
| GET | `/api/orders/my` | User |
| GET | `/api/orders/seller` | Sales |
| GET | `/api/orders`, `/api/orders/stats` | Admin |
| PUT | `/api/orders/:id/status` | Admin |
| GET / PUT / DELETE | `/api/users`, `/api/users/:id/role` | Admin |

---

## Feature Completion Summary

| Feature | What was implemented | How it works | Assumptions / Limitations |
|---|---|---|---|
| **Authentication** | Register, login, session token | Passwords hashed with bcrypt; JWT issued on login (7-day expiry) and sent as a Bearer token | Admin accounts come only from the seed script; registration allows only User or Sales Person |
| **Role-Based Access** | Admin, Sales Person, User permissions | `protect` verifies the JWT; `authorize(...roles)` blocks other roles with 403; frontend routes also redirect by role | Frontend guards are for convenience only; real enforcement is on the backend |
| **Product CRUD** | Create, read, update, delete products | Admin manages all products; Sales can only edit or delete products where `seller` equals their ID (otherwise 403) | No pagination |
| **Cloudinary Upload** | Product image upload | Multer keeps the file in memory and streams it straight to Cloudinary; only the returned URL and public ID are stored; old images are deleted on replace or delete | Max 5 MB, images only |
| **Search & Filters** | Keyword, category and price range filters | Public `GET /api/products` builds a MongoDB query from the query params; the frontend queries the backend with a short debounce | Keyword search uses a case-insensitive regex |
| **Wishlist** | Add and remove wishlist items | Stored per user; toggled from the product card; count shown in the navbar | Users only |
| **Cart** | Add, change quantity, remove, item count | Stored per user in the database; navbar shows total item count | Stock isn't re-checked at add-to-cart time |
| **Razorpay Checkout** | Test-mode payment | Backend calculates the amount from the cart and creates a Razorpay order; the frontend opens checkout; the backend verifies the HMAC-SHA256 signature and the amount, then saves the order, reduces stock and clears the cart | Test mode only; duplicate payment IDs are ignored |
| **Order History & Dashboards** | Per-role order views | User sees own orders; Sales sees only the order items for their products; Admin sees all orders, can update status, and sees stats (sales, orders, users, products) | Sales view shows their share of each order |
| **Admin User Management** | List users, change roles, delete users | Admin-only routes; admins can't change or delete themselves | None |
| **Git Workflow** | Milestone commits and a PR | 10+ descriptive commits; payments and orders developed on `feature/razorpay-orders` and merged to `main` through a Pull Request | None |
| **Deployment** | Live app | Backend on Render, frontend on Vercel, all secrets as environment variables | Render free tier has cold starts |

---

## Deployment Notes

**Backend (Render):** Root directory `backend`, build command `npm install`, start command `npm start`. Add every key from `backend/.env.example` as an environment variable. Set `CLIENT_URL` to the Vercel URL (no trailing slash).

**Frontend (Vercel):** Root directory `frontend`, framework preset Vite. Set `VITE_API_URL` to `https://<render-service>.onrender.com/api`.

**Database:** MongoDB Atlas with network access allowed for Render.

---

## Known Limitations

- No pagination on product or order lists.
- Stock is checked only when payment completes, not when adding to the cart.
- Admin accounts can only be created through the seed script.
- Razorpay runs in test mode only.