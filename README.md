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

The backend uses Sequelize models located in `backend/src/models` with the same structure.

## AI Tool Usage Log (MANDATORY)

This project used an AI assistant during development for code inspection, debugging, and implementing fixes. Below is a condensed log of interactions and actions performed by the assistant (the assistant edited files and ran local checks in the workspace):

- Inspected repository files (backend and frontend sources) to understand architecture.
- Diagnosed authentication issues: confirmed seeded user records exist and that provided password hash did not match `password123`.
- Added a temporary Node script `backend/tmp_check.js` to verify bcrypt password comparison locally.
- Diagnosed `currentBalance.toFixed` runtime error in the frontend — patched `frontend/src/components/Dashboard/Dashboard.jsx` to convert the balance (Sequelize DECIMAL string) to a number using `parseFloat`.
- Found backend bug: `transaction.service` referenced `sequelize.Op` incorrectly; patched to import `Op` from `sequelize` in `backend/src/services/transaction.service.js`.
- Added `backend/tmp_history_check.js` to verify transaction history retrieval.
- Normalized transaction data and made frontend date formatting robust in `frontend/src/components/Dashboard/TransactionHistory.jsx` (handle `createdAt` / `created_at` and parse decimal amounts).
- Implemented feature: show sender/receiver owner names — added protected endpoint `GET /api/auth/users` in `backend/src/controllers/auth.controller.js` and route in `backend/src/routes/auth.routes.js`.
- Updated `TransactionHistory.jsx` to fetch account → owner mapping and display owner names under account numbers.

Files created/modified by assistant (high level):
- backend: `tmp_check.js`, `tmp_history_check.js`, changes to `src/services/transaction.service.js`, `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`
- frontend: changes to `src/components/Dashboard/Dashboard.jsx`, `src/components/Dashboard/TransactionHistory.jsx`

Note: The AI assistant executed local scripts (Node) and read/wrote files within the repository workspace to validate fixes. No external network services were used by the assistant beyond the developer environment commands shown in the edit history.

## Preparing for Submission (GitHub + Video)

1. Create a new public GitHub repository and push this project:
```bash
# from repo root
git init
git add .
git commit -m "Final: Transaction System assignment"
# create remote repo on GitHub (use gh CLI or GitHub web UI), then:
git remote add origin git@github.com:<your-username>/<repo>.git
git branch -M main
git push -u origin main
```

2. Recording a short demo video (recommended):
- Use screen recording tools: OBS Studio, Loom, or native OS recorder.
- Walkthrough: start backend, start frontend, login with seeded user (e.g., `admin@example.com`), show dashboard, perform a transfer, show transaction history with names/dates.
- Upload to YouTube (unlisted) or cloud storage and include the link in the README.

## Notes & Next Steps

- If you want, I can prepare a ready-to-push branch (create a git repo and instructions) but I cannot push to your GitHub account from this environment — you'll need to run the `git` commands above and provide the remote.
- I can also create a short script to re-seed DB with correct bcrypt hashes if you prefer automated seeding.

---

If you'd like, I can now:
- add a `DATABASE_SEED.md` script to safely reseed users with correct password hashes, or
- produce a small Postman collection JSON file for the core endpoints.

Which would you like next?
# Real-time Transaction & Audit Log System

A full-stack application for peer-to-peer fund transfers with immutable audit logging, built with React, Node.js, Express, and MySQL.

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

## 🏗️ Architecture
