# AI Tool Usage Log

Date: 2025-12-24

Purpose
-------
This document records the actions performed by the AI assistant during development, debugging, and documentation of the Assignment project. It is intended for submission with the assignment to demonstrate the assistance and automation steps taken.

Environment
-----------
- OS: Windows (user workspace path: C:/Users/DHEERAJ/OneDrive/Documents/Desktop/Assignment)
- Backend: Node.js + Express + Sequelize (MySQL)
- Frontend: React

Summary of AI Actions
---------------------
- Performed repository inspection and produced a project overview.
- Diagnosed authentication and runtime issues (seeded password mismatch; frontend toFixed error; transaction history retrieval error; Invalid Date formatting).
- Applied targeted code fixes to backend and frontend to resolve runtime and logic errors.
- Added endpoints and small diagnostic scripts to validate behavior.
- Created documentation files including README and API documentation.
- Provided guidance for creating a Postman collection and confirming `baseUrl`.

Chronological Action Log 
------------------------------------
1. Repository scan and overview
   - Read core files across `backend/` and `frontend/` to understand architecture and identify likely failure points.

2. Diagnostics: login failure investigation
   - Ran a local bcrypt compare in a temporary script to verify seeded password hash did not match the claimed password.
   - Result: `bcrypt.compare('password123', <seeded_hash>)` returned `false` — seed password mismatch.

3. Frontend runtime error: `currentBalance.toFixed`
   - Observed frontend crash due to `balance` being a string (DECIMAL from DB).
   - Fix: parse balance to numeric in `frontend/src/components/Dashboard/Dashboard.jsx`.

4. Transaction history not visible / Sequelize `Op` error
   - Error: TypeError: Cannot read properties of undefined (reading 'or') in `auth.controller.register` and earlier in transaction service.
   - Fix: Import `Op` from `sequelize` and replace `User.sequelize.Op.or` / `sequelize.Op` misuse with `Op.or` in affected controller/service files.
   - Re-ran diagnostic script; transaction history returned expected rows (e.g., 2 records in sample run).

5. Date formatting and transaction sign
   - Normalized `createdAt`/`created_at` fields and improved date parsing/formatting in `frontend/src/components/Dashboard/TransactionHistory.jsx`.
   - Added logic to display positive/negative sign depending on whether the logged-in user is sender or receiver.

6. Owner name display
   - Added a protected endpoint to map `account_number` → owner (`backend/src/controllers/auth.controller.js` : `getAllUsers`), then updated the frontend to fetch this mapping and display owner names in the transaction list.

7. Documentation and delivery
   - Created `README.md`, `docs/API_DOCUMENTATION.md`, and this `docs/AI_TOOL_USAGE_LOG.md`.
   - Provided step-by-step Postman guidance and confirmed `baseUrl = http://localhost:5000/api`.

Files Modified / Added (representative)
--------------------------------------
- Modified: `backend/src/controllers/auth.controller.js`
  - Fixed incorrect `Op` usage in `register` and added `getAllUsers` endpoint used by the frontend.
- Modified: `backend/src/services/transaction.service.js`
  - Corrected `Op` import/usage and ensured proper Sequelize queries for transaction retrieval.
- Modified: `frontend/src/components/Dashboard/Dashboard.jsx`
  - Converted account balance to numeric before calling `.toFixed()`.
- Modified: `frontend/src/components/Dashboard/TransactionHistory.jsx`
  - Normalized timestamp fields, parsed amounts, added sign logic, and displayed owner names.
- Added: `backend/tmp_check.js`, `backend/tmp_history_check.js` (diagnostic scripts used to verify DB and service behaviors)
- Added: `docs/API_DOCUMENTATION.md`, `README.md`, `docs/AI_TOOL_USAGE_LOG.md`

Representative Commands & Tests Run
----------------------------------
- Start backend:

```bash
cd backend
npm run start
```

- Start frontend:

```bash
cd frontend
npm start
```

- Diagnostic scripts (examples):

```bash
node backend/tmp_check.js        # bcrypt compare test for seeded user
node backend/tmp_history_check.js # call transaction service to fetch history
```

- API tests (curl / Postman examples):

POST http://localhost:5000/api/auth/register
POST http://localhost:5000/api/auth/login

Notes & Repro Steps
-------------------
- If registration/login fails for seeded accounts, re-seed the DB or update the seeded password hashes to match intended passwords (bcrypt hashes must be generated with the same salt rounds used by the model hook).
- Decimal values stored by MySQL (`DECIMAL`) are returned as strings; convert to Number on the client before numeric operations.
- Sequelize operator usage requires importing `Op` from `sequelize` and not using `Model.sequelize.Op`.

Next Steps (suggested)
----------------------
- (Optional) Add a small automated test script (Mocha/Jest) to validate register/login and transaction history endpoints.
- (Optional) Add an SQL reseed script that regenerates bcrypt hashes with the server's hash settings and re-applies seed data.

Acknowledgement
---------------
This file was generated and edited by the AI assistant as part of the assignment support. If you want the log to include additional specific timestamps, terminal outputs, or exact git commit SHAs, tell me which items to include and I will append them.






