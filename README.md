# FiAPI

A banking simulation: a REST API built with Node.js, Express, PostgreSQL and Redis, with a React web app.

> ⚠️ Learning project. It is not ready for production or real money.

## Features

- Register, log in and log out, with automatic access token refresh
- Accounts in MAD, USD or EUR, each with a generated RIB and 4-digit PIN
- Deposit, withdraw and transfer money, protected by the account PIN
- PIN lock after 4 wrong attempts
- Change your name or email, once every 15 days each
- Web dashboard with balances, totals per currency, a session log and profile settings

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
cp backend/.env.example backend/.env
```

## Configuration

Fill in `backend/.env`:

| Variable | Description |
|---|---|
| `DB_HOST`, `DB_PORT` | PostgreSQL address (default `localhost:5432`) |
| `DB_USER`, `DB_PASSWORD` | PostgreSQL credentials (required) |
| `DB_NAME` | Application database, created if missing (required) |
| `DEFAULT_DB` | Existing database used to create `DB_NAME` |
| `REDIS_URL` | Default `redis://127.0.0.1:6379` |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` | Required, at least 16 characters each |
| `BANK_CODE`, `BRANCH_CODE` | Required, 3 characters each |
| `RIB_CHECK_KEY` | Required, 2 characters |
| `DEFAULT_CURRENCY` | Default `MAD` |
| `SALT_ROUNDS` | bcrypt cost, default 10 |

To generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run

```bash
npm run dev
```

The API runs on `http://localhost:3000` and the web app on `http://localhost:5173` (Vite's default). Vite forwards `/api` to the backend. Tables and triggers are created at startup.

> **Upgrading from an older version:** existing tables are not altered. Drop your development database and restart so it is recreated with the new columns. This erases its data.

## API

Base path: `/api/v1`. Protected routes need `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | None | `userName`, `email`, `cin`, `password` |
| POST | `/auth/login` | None | `email`, `password` |
| POST | `/auth/refresh` | Refresh cookie | None |
| POST | `/auth/logout` | Refresh cookie | None |
| GET | `/user` | Bearer | None |
| PATCH | `/user` | Bearer | `userName` |
| PATCH | `/user/email` | Bearer | `email` (new), `password` |
| DELETE | `/user` | Bearer | None |
| POST | `/accounts` | Bearer | `nickname`, `balance`, `currency` |
| GET | `/accounts/:accId` | Bearer | None |
| DELETE | `/accounts/:accId` | Bearer | None |
| POST | `/transactions/deposit` | Bearer | `accId`, `pin`, `amount` |
| POST | `/transactions/withdraw` | Bearer | `accId`, `pin`, `amount` |
| POST | `/transactions/transfer` | Bearer | `senderAccountId`, `receiverRib`, `pin`, `amount` |

Health check: `GET /api/health`

### Rules

| Field | Rule |
|---|---|
| `userName` | 6–30 **lowercase** letters and spaces |
| `cin` | One capital letter and 7 digits, like `A1234567` |
| `password` | 12–64 characters with upper, lower, number and symbol, no spaces |
| `nickname` | 3–20 letters and spaces, unique per user |
| `currency` | `MAD`, `USD` or `EUR` |
| `balance`, `amount` | Multiples of 100 (opening balance may be 0) |
| `pin` | 4 digits, shown once when the account is created |
| `receiverRib` | 24 characters |

An account can only be closed when its balance is 0.

### Example

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"userName":"test user","email":"test@example.com","cin":"A1234567","password":"Str0ng!Passw0rd"}'
```

## Security, caching and limits

- Access tokens last 15 minutes. Refresh tokens last 7 days, in a signed, HTTP-only, `SameSite=Strict` cookie, and are stored as SHA-256 hashes.
- Passwords and PINs are hashed with bcrypt.
- 4 wrong PINs lock the account's PIN for 15 minutes (`423`).
- Database triggers enforce the 15-day change limit (`429`).
- Withdrawals and transfers lock rows with `SELECT ... FOR UPDATE`.
- Redis caches user data for about 120 s and account data for about 50 s.
- Rate limits: 100 requests per minute on `/api`, and a separate 100 per minute on `/api/v1/auth`.

## Project structure

```
FiAPI/
├── package.json            # runs backend and frontend together
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── routes.js
│       ├── config/         # environment validation
│       ├── db/             # pool, tables, triggers
│       ├── redis/          # clients, cache, keys, rate limiting
│       ├── middlewares/
│       ├── errors/
│       ├── utils/
│       └── modules/        # auth, users, accounts, transactions
└── frontend/
    └── src/
        ├── api/            # Axios client and token refresh
        ├── pages/
        ├── features/       # auth, accounts, transactions, settings
        ├── components/
        ├── context/        # toast messages
        └── styles/
```
