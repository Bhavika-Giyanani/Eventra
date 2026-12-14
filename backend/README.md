# Eventra API

Express 5 REST API with Prisma, PostgreSQL (Supabase), JWT auth and Swagger docs.

## Setup
```
npm install
cp .env.example .env      # fill in the values
npx prisma migrate deploy
npm run seed:admin        # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev
```
API docs: http://localhost:4000/api/docs/

## Environment variables
| Name | Purpose |
|---|---|
| `DATABASE_URL` | Pooled connection (Supabase transaction pooler, with `?pgbouncer=true`) |
| `DIRECT_URL` | Direct or session-pooler connection, used by migrations |
| `JWT_SECRET` | Signs login tokens |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by `npm run seed:admin` |
| `CLIENT_ORIGIN` | Frontend URL allowed by CORS (unset allows any origin) |
| `TRUST_PROXY` | Set to `1` behind a proxy such as Render, so rate limits are per client |

## Tests
Tests delete every row, so they use a separate local database (`.env.test`, see below).
```
npm run db:test:migrate
npm test
```
Test files: model and validator specs (pure), `*.test.js` API specs (Supertest), docs and security specs.
`.env.test` needs `DATABASE_URL`, `DIRECT_URL` and `JWT_SECRET` for a throwaway database. The setup refuses to run if it matches `.env`.

## Structure
```
src/
  config/       shared Prisma client
  models/       pure domain rules (hasStarted, isCancellable, DTO mapping)
  validators/   request validation
  services/     use cases (auth, events, bookings)
  controllers/  HTTP handling only
  routes/       URL to controller wiring
  middleware/   auth, rate limiting, error handling
  docs/         OpenAPI document
tests/
prisma/         schema and migrations
```

## Design decisions
- **Money** is stored as integer paise and returned as rupees.
- **No overselling:** booking decrements seats with a conditional update inside a transaction, so competing requests cannot take the same seat.
- **Cancelling** flips the status with a conditional update, so seats are returned exactly once.
- **Booking keeps the price at booking time**, so later price changes do not alter totals.
- **Deleting an event** is a soft delete. Bookings for an event that has not started are cancelled, and history is kept. A deleted event's code stays reserved.
- **Editing an event** never changes its seats. Use `add-seats`.
- **Login** is rate limited per client (10 failed attempts per 15 minutes). The counter is in memory, which suits a single instance.
- Admins are created with the seed script. Public registration only creates normal users.

## Deployment (Render, same frontend and API URL)

The backend serves the production frontend build at `/`, while the API and docs
remain at `/api` and `/api/docs`. Update the existing Render web service:

- Root Directory: repository root (leave it blank).
- Build Command:
  `npm ci --prefix backend --include=dev && npm ci --prefix frontend && npm run build --prefix frontend && cd backend && npx prisma generate && npx prisma migrate deploy`
- Start Command: `cd backend && npm start`
- `CLIENT_ORIGIN`: `https://eventra-2n9l.onrender.com`
- `TRUST_PROXY`: `1` (Render sits behind a proxy; this lets rate limiting use the client IP).
- Leave `VITE_API_URL` unset so the frontend calls `/api` on the same origin.

Keep the existing database and JWT environment variables on the Render service.
If migrations cannot reach Supabase, use the session pooler URL for `DIRECT_URL`
(the direct host is IPv6 only). Do not create a separate Render Static Site if
the frontend must use the existing backend URL.