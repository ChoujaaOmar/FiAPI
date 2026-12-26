# FiAPI: Banking API

A REST API that simulates core banking operations: users, accounts, deposits, withdrawals and transfers. Built with Node.js, Express, PostgreSQL and Redis.

> Learning project. It is not ready for production or real money.

## Features

- **Authentication:** JWT access tokens and a refresh token in a signed, HTTP-only cookie. Refresh tokens are stored as SHA-256 hashes.
- **Accounts:** create, view and close accounts, each with a generated RIB and a 4-digit PIN.
- **Money movement:** deposit, withdraw and transfer inside database transactions.
- **Concurrency:** withdrawals and transfers lock rows with `SELECT ... FOR UPDATE`. Transfers lock in a fixed order to reduce deadlocks.
- **Validation:** request bodies are checked with Zod.
- **Protection:** bcrypt for passwords and PINs, parameterized queries, Helmet, and Redis-backed rate limiting.

## Tech stack

Node.js · Express 5 · PostgreSQL (`pg`) · Redis (`ioredis`) · Zod · JSON Web Tokens · bcrypt

## Getting started

### Requirements
- Node.js 20 or newer
- PostgreSQL 13 or newer
- Redis

### Install
```bash
git clone https://github.com/ChoujaaOmar/FiAPI.git
cd FiAPI
npm install
cd backend
npm install
```

### Configure
Create `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=fiapi

REDIS_URL=redis://127.0.0.1:6379

JWT_ACCESS_SECRET=replace_with_a_long_random_string
JWT_REFRESH_SECRET=replace_with_another_long_random_string
COOKIE_SECRET=replace_with_a_third_long_random_string

BANK_CODE=000
BRANCH_CODE=000
RIB_CHECK_KEY=00
DEFAULT_CURRENCY=MAD
```

### Run
```bash
node server.js
```
The server listens on `http://localhost:3000`. The database and tables are created on first start.

## API reference

Base path: `/api/v1`. Protected routes need `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | No | `firstName`, `lastName`, `email`, `cin`, `password` |
| POST | `/auth/login` | No | `email`, `password` |
| POST | `/auth/refresh` | Cookie | none |
| GET | `/user` | Yes | none |
| DELETE | `/user` | Yes | none |
| POST | `/accounts` | Yes | `nickname`, `balance`, `currency` (MAD, USD, EUR) |
| GET | `/accounts/:accId` | Yes | none |
| DELETE | `/accounts/:accId` | Yes | none |
| POST | `/transactions/deposit` | Yes | `accId`, `pin`, `amount` |
| POST | `/transactions/withdraw` | Yes | `accId`, `pin`, `amount` |
| POST | `/transactions/transfer` | Yes | `senderAccountId`, `receiverRib`, `pin`, `amount` |

Health check: `GET /api/health`

### Example
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@example.com","cin":"A1234567","password":"Passw0rd!"}'
```

## Project structure
```
backend/
  app.js, server.js
  src/
    config/       database, Redis, environment
    routes/v1/    endpoints
    controllers/  request handling
    services/     business logic and SQL
    middlewares/  auth, validation, rate limiting, logging
    schemas/      Zod schemas
    utils/        helpers
frontend/         React + Vite starter (not built yet)
```

## Roadmap
- [ ] Automated tests, including concurrent withdrawals
- [ ] Stricter limits on login and PIN attempts
- [ ] Refresh token rotation on every refresh, and logout
- [ ] Transaction history endpoint that survives account closure
- [ ] Currency checks on transfers
- [ ] Docker Compose setup
