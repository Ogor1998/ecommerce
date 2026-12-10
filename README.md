# Ecommerce

A full-stack ecommerce application for browsing products, managing a shopping cart, placing orders, and administering products and customers.

## Features

- Product catalog with search, category and price filters, sorting, and pagination
- Product detail pages and stock status
- User registration, login, password management, profile management, and account deletion
- Shopping cart and saved shipping addresses
- Paystack checkout and payment verification
- Order history and admin order status management
- Admin dashboards for products, customers, and orders
- Cloudinary image uploads
- Responsive Material UI interface

## Tech Stack

**Frontend**
- React 19
- Vite
- React Router
- Material UI
- Axios

**Backend**
- Node.js
- Express 5
- MongoDB with Mongoose
- JSON Web Tokens and cookies
- Cloudinary and Multer
- Paystack

## Prerequisites

Install the following before starting:

- Node.js 20.19 or newer
- npm
- MongoDB, available locally or as a hosted MongoDB deployment
- A Cloudinary account for product and profile image uploads
- A Paystack account for checkout and payment webhooks

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Ogor1998/ecommerce.git
cd ecommerce
```

### 2. Install frontend dependencies

The backend dependencies are currently installed through the project root package:

```bash
npm install
```

### 3. Configure the frontend

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000
```

Restart the Vite development server after changing frontend environment variables.

### 4. Configure the backend

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

DB_URL=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_KEY=your-cloudinary-api-key
CLOUDINARY_SECRET=your-cloudinary-api-secret

PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key
```

For MongoDB Atlas, set `DB_URL` to the connection string provided by your cluster.

For production, set:

- `NODE_ENV=production`
- `CLIENT_URL` to the deployed frontend URL
- `VITE_API_URL` to the deployed backend URL
- Paystack to live credentials
- secure, strong values for `JWT_SECRET`

Never commit `.env` files or API credentials.

### 5. Seed the product catalogue

The seed script clears existing products and inserts 200 example products:

```bash
cd backend
node seeds/index.js
```

The seed script reads `MONGO_URI` when it is set, or otherwise uses `mongodb://127.0.0.1:27017/ecommerce`. If your backend database is different, add `MONGO_URI` to `backend/.env`.

### 6. Start the backend

From the `backend` directory:

```bash
node index.js
```

The API should be available at `http://localhost:5000`.

### 7. Start the frontend

Open a second terminal in the project root:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Usage

### Browse and filter products

1. Visit `/products/shop`.
2. Search by name or description.
3. Filter by category or price.
4. Sort or move between result pages.
5. Open a product at `/products/<slug>` to view its details.

Example filtered URL:

```text
http://localhost:5173/products/shop?q=hoodie&category=Apparel&sort=price&page=1
```

### Create an account and sign in

Register at `/register`, then sign in at `/login`. Authentication is maintained with an HTTP-only JWT cookie.

### Manage a cart and checkout

1. Add a product to the cart.
2. Open the cart and change quantities or remove items.
3. Confirm a saved or newly entered shipping address.
4. Start checkout.
5. Complete the Paystack payment and return to `/orders/success`.

### Use the admin area

Users with the `admin` role can access `/admin`. The admin area includes:

- `/admin/products` for product management
- `/admin/products/new` for creating products
- `/admin/orders` for order management
- `/admin/customers` for customer management

## API Overview

The backend exposes the following route groups:

| Route group | Purpose |
| --- | --- |
| `/products` | Product listing, filtering, categories, details, and admin product operations |
| `/cart` | Cart retrieval and updates |
| `/login`, `/register` | Authentication |
| `/check-auth`, `/logout` | Session checks and logout |
| `/profile` | User profile operations |
| `/addresses` | Shipping address operations |
| `/orders` | Checkout, payment verification, and order management |
| `/webhooks/paystack` | Paystack payment webhook |

## Scripts

Run these from the project root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production frontend build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

Run these from `backend/`:

| Command | Purpose |
| --- | --- |
| `node index.js` | Start the API server |
| `node seeds/index.js` | Replace product data with seed products |

## Project Structure

```text
ecommerce/
├── src/
│   ├── api/             # Axios API clients
│   ├── components/      # Reusable, cart, admin, checkout, and profile UI
│   ├── context/         # Authentication, cart, order, profile, and notification state
│   ├── pages/           # Top-level application pages
│   └── users/           # Login and registration
├── backend/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication and validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   ├── seeds/           # Product seed data
│   └── webhooks/        # Payment webhook handlers
├── public/              # Static public assets
└── package.json         # Frontend dependencies and scripts
```

## Paystack Webhooks

For local webhook testing, expose the backend with a secure tunnel and register this endpoint with Paystack:

```text
https://<public-backend-host>/webhooks/paystack
```

The backend verifies the Paystack webhook signature using `PAYSTACK_SECRET_KEY`.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused feature or bugfix branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make the changes and keep the existing code style.
4. Run checks before submitting:

   ```bash
   npm run lint
   npm run build
   ```

5. Commit with a clear message and open a pull request.
6. Describe the problem, implementation, and testing performed. Include screenshots for UI changes.

Please do not include `.env` files, credentials, database exports, or sensitive user data in commits or pull requests.

## License

No license has been specified for this project. Add an appropriate `LICENSE` file before distributing the project.
