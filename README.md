# FiAPI

A banking simulation with a REST API (Node.js, Express, PostgreSQL, Redis) and a React web app.

> ⚠️ Learning project. It is not ready for production or real money.

## Features

- Register, log in and log out, with automatic access token refresh
- Open and close accounts in MAD, USD or EUR, each with a generated RIB and 4-digit PIN
- Deposit, withdraw and transfer money, protected by the account PIN
- Change your email or delete your profile
- Web dashboard with balances, totals per currency and a log of the current session's operations

## Tech stack

- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), Redis (`ioredis`), Zod, JWT, bcrypt, Helmet, `express-rate-limit`
- **Frontend:** React 19, Vite 8, Axios

## Requirements

- Node.js 22.12+
- PostgreSQL 13+
- Redis
- nodemon, for `npm run dev` (`npm install -g nodemon`)

## Installation

```bash
git clone https://github.com/ChoujaaOmar/FiAPI.git
cd FiAPI
npm install
npm install --prefix backend
npm install --prefix frontend
```

## Environment variables

Create `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=fiapi

REDIS_URL=redis://127.0.0.1:6379

# at least 16 characters each
JWT_ACCESS_SECRET=replace_with_a_long_random_string
JWT_REFRESH_SECRET=replace_with_another_long_random_string
COOKIE_SECRET=replace_with_a_third_long_random_string

BANK_CODE=000
BRANCH_CODE=000
RIB_CHECK_KEY=00
DEFAULT_CURRENCY=MAD
```

Optional: `NODE_ENV`, `DB_POOL_MAX` (10), `DB_POOL_MIN` (0), `DB_SSL_REJECT_UNAUTHORIZED` (used in production).

## Run

```bash
npm run dev
```

This starts the API on `http://localhost:3000` and the web app on Vite's address, usually `http://localhost:5173`. Vite forwards `/api` requests to the backend. The database and tables are created on first start.

To run them separately:

```bash
cd backend && nodemon src/server.js
cd frontend && npm run dev
```

## API

Base path: `/api/v1`. Protected routes need `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | None | `userName`, `email`, `cin`, `password` |
| POST | `/auth/login` | None | `email`, `password` |
| POST | `/auth/refresh` | Refresh cookie | None |
| POST | `/auth/logout` | Refresh cookie | None |
| GET | `/user` | Bearer | None |
| PATCH | `/user/email` | Bearer | `email` (new), `password` |
| DELETE | `/user` | Bearer | None |
| POST | `/accounts` | Bearer | `nickname`, `balance`, `currency` |
| GET | `/accounts/:accId` | Bearer | None |
| DELETE | `/accounts/:accId` | Bearer | None |
| POST | `/transactions/deposit` | Bearer | `accId`, `pin`, `amount` |
| POST | `/transactions/withdraw` | Bearer | `accId`, `pin`, `amount` |
| POST | `/transactions/transfer` | Bearer | `senderAccountId`, `receiverRib`, `pin`, `amount` |

Health check: `GET /api/health`

### Validation rules

| Field | Rule |
|---|---|
| `userName` | 6–30 letters and spaces, saved in lowercase |
| `cin` | One capital letter and 7 digits, like `A1234567` |
| `password` | 12–64 characters with upper, lower, number and symbol, no spaces |
| `nickname` | 3–20 letters and spaces, unique per user |
| `balance` | 0 or more, default 0 |
| `currency` | `MAD`, `USD` or `EUR` |
| `pin` | 4 digits, shown once when the account is created |
| `amount` | Greater than 0 |
| `receiverRib` | 24 characters |

An account can only be closed when its balance is 0.

### Example

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"userName":"Test User","email":"test@example.com","cin":"A1234567","password":"Str0ng!Passw0rd"}'
```

## Security, caching and limits

- Access tokens last 15 minutes. Refresh tokens last 7 days, in a signed, HTTP-only, `SameSite=Strict` cookie, and are stored as SHA-256 hashes.
- Passwords and PINs are hashed with bcrypt.
- Withdrawals and transfers lock rows with `SELECT ... FOR UPDATE`.
- User data is cached in Redis for about 120 s and account data for about 50 s, and cleared after changes.
- Rate limits: 100 requests per minute on `/api`, and a separate 100 per minute on `/api/v1/auth`.

## Project structure

```
FiAPI/
├── package.json        # runs backend and frontend together
├── backend/
│   ├── app.js
│   ├── server.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── errors/
│       ├── lib/
│       ├── middlewares/
│       ├── routes/v1/
│       ├── schemas/
│       ├── services/
│       └── utils/
└── frontend/
    ├── vite.config.js
    └── src/
        ├── App.jsx        # login and registration
        ├── Dashboard.jsx  # accounts and transactions
        └── api.js         # Axios client and token refresh
```
