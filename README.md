# androbuddyTask
The Task is regarding Customer Services
# ShopSphere – E-commerce Backend API

## Project Overview

ShopSphere is an e-commerce backend application built using Node.js, Express.js, Sequelize ORM, and MySQL.

It provides customer authentication, shopping cart management, order processing, and admin order status management.

## Technologies Used

- Node.js
- Express.js
- Sequelize ORM
- MySQL
- JSON Web Token (JWT)
- bcrypt
- Zod
- Jest
- Supertest

## Project Structure

```text
androbuddyTask/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── schemas/
├── tests/
├── app.js
├── server.js
├── seedAdmin.js
├── seedProducts.js
├── package.json
└── .env (create locally)
```

## Features

### Authentication
- Customer registration
- Customer login
- JWT-based authentication
- Get logged-in customer details

### Shopping Cart
- View cart items
- Add products to cart
- Update item quantities
- Remove individual items
- Clear cart
- Validate product availability and stock

### Orders
- Create orders from cart items
- Automatically calculate order totals
- Save product name and price snapshots
- Reduce product stock during checkout
- View customer order history
- View individual order details
- Cancel eligible orders and restore stock
- Admin-only order status updates

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/MissMindsetPlayer/androbuddyTask.git
cd androbuddyTask
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000

DB_NAME=ecommerce_db
DB_USER=root
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=3306

JWT_SECRET=your_secret_key

ADMIN_EMAIL=admin@shopsphere.com
ADMIN_PASSWORD=your_admin_password
```

Update the database credentials according to your local MySQL configuration.

### 4. Create the database

Create a MySQL database named:

```sql
CREATE DATABASE ecommerce_db;
```

### 5. Seed products and admin

Run:

```bash
node seedProducts.js
node seedAdmin.js
```

### 6. Start the server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Server runs at:

```text
http://localhost:5000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register customer |
| POST | `/auth/login` | Login customer |
| GET | `/auth/me` | Get current user |

### Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | View cart |
| POST | `/cart/items` | Add cart item |
| PATCH | `/cart/items/:item_id` | Update quantity |
| DELETE | `/cart/items/:item_id` | Remove cart item |
| DELETE | `/cart` | Clear cart |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders` | Create order |
| GET | `/orders` | Get customer orders |
| GET | `/orders/:id` | Get order details |
| POST | `/orders/:id/cancel` | Cancel order |
| PATCH | `/orders/:id/status` | Update order status (Admin only) |

Protected endpoints require a JWT token in the request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Order Status Flow

```text
Pending → Paid → Shipped → Delivered
    ↓       ↓
 Cancelled
```

Orders can be cancelled while their status is pending or paid.

## Running Tests

Run the Jest test suite:

```bash
npm test
```

The project includes automated API tests using Jest and Supertest.

## Repository

GitHub: https://github.com/MissMindsetPlayer/androbuddyTask

## Author

ShopSphere Backend Project