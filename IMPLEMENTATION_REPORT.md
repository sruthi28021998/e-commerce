# Implementation Report – ShopHub (Role-Based E-Commerce Platform)

**Repository:** https://github.com/sruthi28021998/e-commerce.git
**Live Frontend (Vercel):** https://e-commerce-steel-sigma.vercel.app
**Live Backend (Render):** https://backend-8smf.onrender.com

## 1. Features Completed

- JWT authentication with bcrypt password hashing (register, login, session token)
- Role-based access control for Admin, Sales Person and User, enforced on the backend
- Product CRUD with ownership validation, plus Cloudinary image upload
- Public product listing with keyword, category and price-range filters
- Wishlist (add/remove) and cart (quantity update, remove, item count in navbar)
- Razorpay test-mode checkout with backend signature verification
- Order history per role, Sales and Admin dashboards, admin stats and user management
- Git workflow with milestone commits and a merged Pull Request
- Live deployment on Render (backend) and Vercel (frontend)

## 2. How Each Feature Was Implemented

| Feature | Implementation |
|---|---|
| Authentication | Passwords are hashed with bcrypt before saving. A JWT (7-day expiry) is issued on login and sent as a Bearer token. The `protect` middleware verifies it and loads the user. |
| Role-Based Access | The `authorize(...roles)` middleware returns 403 for disallowed roles on every protected route. The frontend also hides links and redirects, but the backend is the real enforcement. Registration cannot create an Admin; admins come only from the seed script. |
| Product CRUD | Admin can manage any product. For Sales, update and delete compare the product's `seller` with the logged-in user and return 403 if they differ. |
| Cloudinary Upload | Multer keeps the file in memory and streams it directly to Cloudinary. Only the returned URL and public ID are stored, and old images are deleted on replace or delete. |
| Search & Filters | `GET /api/products` builds a MongoDB query from `q`, `category`, `minPrice` and `maxPrice`. The frontend queries the backend with a short debounce. |
| Wishlist & Cart | Stored per user in the database. The navbar shows the wishlist and cart counts, and cart quantities can be changed or removed. |
| Razorpay | The backend calculates the amount from the cart in the database (the client's amount is never trusted) and creates the Razorpay order. After checkout the backend verifies the HMAC-SHA256 signature and the order amount, then saves the order, reduces stock and clears the cart. Duplicate payment IDs are ignored. |
| Orders & Dashboards | Users see their own orders. Sales see only the items of their products. Admin sees all orders, can update status, and sees total sales, orders, users and products. |
| Deployment | Backend on Render with root directory `backend`; frontend on Vercel with root directory `frontend`; all secrets stored as environment variables. |

## 3. Challenges Faced and How They Were Solved

1. **Razorpay account setup.** Onboarding asked for many details and blocked access to the dashboard. I completed the basic details, switched to Test Mode and generated test keys without needing live activation or IP whitelisting.
2. **Payment rejected with a test card.** The international test card failed with "International cards are not supported". I switched to Razorpay's Indian test Mastercard and the test UPI ID `success@razorpay`.
3. **Missing dependencies.** The seed script failed with `Cannot find module 'dotenv'` because packages weren't installed. Running `npm install` in the backend folder fixed it.
4. **Render build failure.** Render looked for `package.json` in the repo root and failed with ENOENT. Setting the service's Root Directory to `backend` fixed it.
5. **Keeping secrets out of GitHub.** I added `.env` to `.gitignore`, committed only `.env.example` files, verified with `git status`, and set all secrets as environment variables on Render and Vercel.
6. **Frontend and backend connection after deployment.** I set `VITE_API_URL` on Vercel to the Render URL plus `/api`, and `CLIENT_URL` on Render to the Vercel URL, so CORS allowed the requests.

## 4. Pending Features and Known Limitations

- No pagination on product or order lists
- Stock is checked only when payment completes, not at add-to-cart time
- Admin accounts can only be created through the seed script
- Razorpay is in test mode only
- Render's free tier sleeps, so the first request can take about a minute

## 5. Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Sales Person | sales@example.com | Sales@123 |
| User | user@example.com | User@123 |

Razorpay test payment: Mastercard `5267 3181 8797 5449`, any future expiry, any CVV, any OTP (or UPI ID `success@razorpay`). No real money is charged.