# Transaction System

## Project Overview

This repository contains a full-stack Transaction System assignment: an Express + Sequelize (MySQL) backend and a React frontend. The application supports user registration/login (JWT), account balances, transfers with ACID transactions and audit logging, and transaction history viewing. I implemented fixes to frontend date/amount handling, normalized server responses, and added a protected endpoint to map account numbers to user names for UI display.

## Setup / Run Instructions

Prerequisites:
- Node.js (>=16)
- MySQL server
- npm

1. Clone the repo locally and install dependencies for both backend and frontend.

Backend
```bash
cd backend
npm install
```
Create a MySQL database per `database/schema.sql` and run the SQL to create tables and seed data (or use the provided seed file).

Ensure `.env` in `backend/` contains:
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=transaction_db
DB_USER=<db_user>
DB_PASSWORD=<db_password>
JWT_SECRET=<random_secret>
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```
Start backend:
```bash
npm run dev   # uses nodemon if installed
# or
node server.js
```

Frontend
```bash
cd frontend
npm install
npm start
```
The frontend is proxied to `http://localhost:5000` by the `proxy` setting in `frontend/package.json`.

## API Documentation (core endpoints)

Base URL: `http://localhost:5000/api`

Auth
- POST `/auth/register` — register a new user
	- Body: `{ username, email, password, full_name, confirm_password }`
	- Returns: `{ success, token, user }`

- POST `/auth/login` — login
	- Body: `{ email, password }`
	- Returns: `{ success, token, user }`

- GET `/auth/profile` — get current user (protected)
	- Header: `Authorization: Bearer <token>`

- GET `/auth/users` — list account → owner mappings (protected)
	- Returns: `{ success, data: [{ account_number, user_id, username, full_name, email }, ...] }`

Transactions
- POST `/transactions/transfer` — transfer funds (protected)
	- Body: `{ receiver_account, amount, description }`
	- Returns: `{ success, message, data: { transaction_id, amount, receiver_account, new_balance, timestamp } }`

- GET `/transactions/history` — get paginated history for logged-in user (protected)
	- Query: `?page=1&limit=20`
	- Returns: `{ success, data: [transactions], pagination }`

- GET `/transactions/balance` — get current balance for logged-in user (protected)

Error responses follow `{ success: false, message, errors? }`.

## Database Schema

Tables (see `database/schema.sql`):

- `users`:
	- `id`, `username`, `email`, `password_hash`, `full_name`, `is_active`, timestamps

- `accounts`:
	- `id`, `user_id` (FK -> users.id), `account_number`, `balance` (DECIMAL), `currency`, `is_active`, timestamps

- `transactions` (audit log):
	- `id`, `transaction_id` (UUID), `sender_account`, `receiver_account`, `amount` (DECIMAL), `currency`, `status` (ENUM), `description`, `completed_at`, `metadata` (JSON), timestamps



## 📋 Features

### Backend
- **JWT Authentication**: Secure token-based authentication
- **Database Transactions**: ACID-compliant fund transfers with rollback
- **Audit Logging**: Immutable transaction records with full details
- **RESTful API**: Clean, documented endpoints
- **Error Handling**: Comprehensive error handling and validation
- **Security**: Password hashing, input validation, SQL injection prevention

### Frontend
- **Responsive UI**: Clean, modern interface without Tailwind
- **Real-time Updates**: Instant balance and transaction history updates
- **Sortable Table**: Multi-column sorting for transaction history
- **Form Validation**: Client-side validation with helpful error messages
- **Secure**: JWT token management with automatic refresh



## 🎥 Demo (Screen Recording)



▶️ Watch demo video: https://drive.google.com/file/d/1WDEZDNUP0BogjeLLM17hqRPu2HVJ8rga/view?usp=sharing

