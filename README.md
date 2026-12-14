# Eventra - Event Ticket Booking System

Eventra is a full-stack event ticket booking application with role-based access for regular users and administrators. Users can discover events, filter the catalog, book tickets, and manage their bookings. Administrators can manage inventory, view live metrics, and maintain the event catalog.

The application is built with React and an Express REST API, backed by PostgreSQL through Prisma.

## Live application

- Application: https://eventra-2n9l.onrender.com
- Swagger API documentation: https://eventra-2n9l.onrender.com/api/docs/
- Health check: https://eventra-2n9l.onrender.com/health

The service is hosted on Render's free tier. Its first request after inactivity may take up to a minute while the server starts.

### Demo accounts

```text
Admin: admin@example.com / Password123@
User:  user@example.com  / Password123@
```

These accounts and eight upcoming events can be created with `npm run seed:demo` in the backend directory.

## Screenshots

### Application splash screen

![Eventra splash screen](screenshots/Splash_Screen.png)

The branded session launch screen introduces Eventra as a live event ticketing workspace and provides a quick skip option.

### Authentication

![Eventra login page](screenshots/Login_Page.png)

The login experience includes the sign-in form, password visibility control, evaluator quick-login buttons, and clear links to create an account.

### Event discovery

![Eventra upcoming events page](screenshots/Events_Page.png)

Users can browse upcoming events, filter by category or search criteria, inspect real-time seat availability, and start booking from individual event cards.

### Ticket booking

![Eventra booking modal](screenshots/Booking_Modal.png)

The booking dialog shows event details and available seats, lets users change the ticket quantity, and calculates the total payable amount before confirmation.

### My bookings

![Eventra bookings page](screenshots/Bookings_Page.png)

The My Bookings page summarizes confirmed, cancelled, and active bookings. It also supports booking-status filters and cancellation of confirmed upcoming reservations.

### Administrator overview

![Eventra admin overview](screenshots/Admin_Overview_Page.png)

The admin overview displays inventory metrics, low-seat and sold-out alerts, quick restocking actions, category inventory, and the next event schedule.

### Event management

![Eventra admin event management](screenshots/Admin_Page.png)

Administrators can create and edit events, add seats, delete listings, and review seat distribution and event details from the management table.

## Features

### User features

- Register and log in with JWT authentication
- Browse upcoming events and search by name, venue, category, date, and price
- View live availability and disabled booking states for sold-out or started events
- Select a ticket quantity and see a live booking total
- Book tickets with backend validation and atomic seat decrements
- View confirmed and cancelled bookings
- Cancel an upcoming confirmed booking with a two-step confirmation

### Admin features

- Create, edit, and soft-delete events
- Add seats to existing events
- View inventory totals, sold-seat counts, and available-seat counts
- Review category-level seat breakdowns and low-inventory alerts
- Open a dedicated admin overview dashboard

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Motion |
| Backend | Node.js, Express 5, Prisma 6 |
| Database | PostgreSQL, hosted on Supabase |
| Authentication | JWT in HttpOnly cookies and bcryptjs |
| API documentation | OpenAPI 3.0 with Swagger UI |
| Backend testing | Jest and Supertest |
| Frontend testing | Vitest and Testing Library |
| Hosting | Render |

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | Application health check |
| `POST` | `/api/auth/register` | Public | Register a `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/auth/me` | Authenticated | Return the current user |
| `POST` | `/api/auth/logout` | Authenticated | Clear the authentication cookie |
| `GET` | `/api/events` | Authenticated | List upcoming events |
| `GET` | `/api/events/search` | Authenticated | Filter events by name, venue, category, date, or price |
| `POST` | `/api/events` | `ADMIN` | Create an event |
| `PUT` | `/api/events/:id` | `ADMIN` | Update event details |
| `DELETE` | `/api/events/:id` | `ADMIN` | Soft-delete an event |
| `POST` | `/api/events/:id/add-seats` | `ADMIN` | Increase available seats |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets |
| `GET` | `/api/bookings/me` | Authenticated | List the current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Authenticated | Cancel an eligible booking |

Full request and response schemas are available at `/api/docs/`.

## Business rules

- Event codes are unique.
- Registration is limited to the `USER` role. Admin accounts are created through a seed script.
- Ticket quantities must be positive whole numbers and cannot exceed available inventory.
- Past events cannot be booked.
- A booking stores the ticket quantity, ticket price at the time of purchase, and the total in cents.
- Only the booking owner can cancel it.
- A confirmed booking can be cancelled only before the event starts and only once.
- Cancelled tickets are returned to inventory.
- Updating event details does not overwrite live seat counts.
- Soft-deleted events remain available in the database for booking history and retain their reserved event codes.

## Project structure

```text
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── scripts/              # Admin and demo seed scripts
│   ├── src/
│   │   ├── config/           # Shared Prisma client
│   │   ├── controllers/      # HTTP request handling
│   │   ├── docs/             # OpenAPI specification
│   │   ├── middleware/       # JWT auth, rate limiting, error handling
│   │   ├── models/           # Domain rules and DTO mapping
│   │   ├── routes/           # Express route wiring
│   │   ├── services/         # Use cases and transactions
│   │   └── validators/       # Request validation
│   └── tests/
└── frontend/
    └── src/
        ├── api/              # Fetch client and session handling
        ├── components/       # Shared layout and UI components
        ├── context/          # Authentication state
        ├── pages/            # Route pages
        ├── utils/            # Formatting and domain helpers
        └── test/             # Vitest setup
```

## Local setup

### Prerequisites

- Node.js 22 or later
- PostgreSQL, such as a local database or Supabase
- npm

### 1. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `CLIENT_ORIGIN` and `TRUST_PROXY`.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled PostgreSQL connection URL |
| `DIRECT_URL` | Direct or session-pooler URL for Prisma migrations |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `ADMIN_EMAIL` | Email for the seeded admin account |
| `ADMIN_PASSWORD` | Password for the seeded admin account |
| `CLIENT_ORIGIN` | Optional allowed CORS origin |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy |
| `PORT` | Backend port; defaults to `4000` |

Run migrations and seed accounts:

```bash
npx prisma migrate deploy
npm run seed:admin
npm run seed:demo
```

### 2. Configure and run the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite server runs at `http://localhost:3000` and proxies `/api` requests to `http://localhost:4000`.

In a separate terminal, start the API:

```bash
cd backend
npm run dev
```

Swagger is available at `http://localhost:4000/api/docs/`, and the API health check is at `http://localhost:4000/health`.

For production-style local serving, build the frontend and start the backend:

```bash
cd frontend
npm run build

cd ../backend
npm start
```

The backend then serves `frontend/dist` from the same origin on `PORT` or port `4000`.

## Testing

### Backend

Backend API tests require a separate throwaway PostgreSQL database. Configure `backend/.env.test` with `DATABASE_URL`, `DIRECT_URL`, and `JWT_SECRET`, then run:

```bash
cd backend
npm run db:test:migrate
npm test
npm run test:coverage
```

The test setup verifies that the test database is not the same database configured in `backend/.env`.

### Frontend

```bash
cd frontend
npm test
npm run test:coverage
npm run lint
npm run build
```

### Current test status

- Backend: 9 suites, 167 tests passing
- Frontend: 9 suites, 39 tests passing

Tests cover authentication, role guards, event CRUD and search, booking and cancellation rules, concurrent inventory changes, login throttling, OpenAPI validity, API session handling, and frontend interactions.

## Design decisions

- **No overselling:** booking and cancellation update seat and booking state through Prisma transactions and conditional updates.
- **Single cancellation:** a booking status change is conditional, preventing duplicate ticket returns during concurrent cancellation requests.
- **Locked booking prices:** totals are stored in integer cents, and later event price changes do not alter existing bookings.
- **Integer currency:** ticket prices use cents in the database and are converted to rupees for the API and UI.
- **Soft deletion:** deleted events are excluded from normal listings while booking history remains intact.
- **Separated concerns:** routes, controllers, services, models, validators, middleware, and documentation keep HTTP handling separate from domain rules.
- **Unified deployment:** the Express server serves both `/api` and the built React SPA, allowing the application to use relative API URLs.
- **Consistent API errors:** the central error handler returns `{ "error": "message" }` and appropriate HTTP status codes.

## Deployment

The live application is deployed as one Render web service backed by Supabase PostgreSQL.

Render configuration:

- Build command:

  ```bash
  npm ci --prefix backend --include=dev && npm ci --prefix frontend && npm run build --prefix frontend && cd backend && npx prisma generate && npx prisma migrate deploy
  ```

- Start command:

  ```bash
  cd backend && npm start
  ```

- Set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- Set `TRUST_PROXY=1` for client-aware login rate limiting.
- Set `CLIENT_ORIGIN` to the Render application URL, or leave it unset to allow the current origin.
- Leave `VITE_API_URL` unset so the frontend uses relative `/api` URLs.

Use Supabase's session pooler for `DIRECT_URL` if the migration build cannot reach the IPv6-only direct database host.

## AI-assisted development

Claude and Gemini were used as development assistants for planning, implementation, test-first backend work, frontend UI work, and deployment troubleshooting. Commits that included substantial AI-generated work identify the assistant in a `Co-authored-by` trailer.

Examples of work checked and refined during development include:

- Switching Prisma from a mismatched release-candidate CLI to Prisma 6
- Using a separate local PostgreSQL database for destructive API tests
- Switching Supabase migration connections to a session pooler when a direct host was IPv6-only
- Adding login rate limiting, JWT route protection, and atomic seat updates
- Verifying the UI with role guards and Vitest interaction tests

AI output was reviewed by running migrations and tests, checking the transaction code, using Swagger, and testing authentication and booking flows by hand.

## Known limitations

- Authentication cookies use `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Login throttling counters are in-memory and suit a single service instance. Multiple instances require a shared store.
- The event catalog has no pagination.
- Render's free tier may delay the first request after inactivity.
- Supabase or Render downtime can affect availability.

