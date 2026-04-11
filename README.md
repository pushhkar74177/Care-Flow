# CareFlow Hub

CareFlow Hub is a full-stack hospital management system with a React frontend and an Express + Prisma backend using PostgreSQL.

## What It Does

- Patient registration and login
- Doctor discovery and appointment booking
- Doctor appointment workflow and prescription creation
- Pharmacy inventory and prescription request processing
- Admin dashboards, doctor management, and analytics
- Role-based profile management

## Tech Stack

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui + Radix UI
- GSAP
- Axios
- Vitest + Testing Library

### Backend

- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcryptjs

## Repository Structure

```text
.
├─ src/                     # Frontend app
├─ public/                  # Static assets
├─ backend/                 # Express API + Prisma schema + seed
├─ docs/                    # Setup and implementation docs
├─ package.json             # Frontend scripts
└─ backend/package.json     # Backend scripts
```

## Prerequisites

- Node.js 20+
- npm
- PostgreSQL 14+

## Environment Setup

Create `backend/.env` from [backend/.env.example](backend/.env.example) and update values:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub"
PORT=3000
NODE_ENV=development
FRONTEND_URL="http://localhost:8080"
JWT_SECRET="your-long-random-secret"
JWT_EXPIRY="24h"
```

Frontend defaults to `http://localhost:3000/api`. You can override with root `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

## Local Development

Run frontend and backend in separate terminals.

### 1. Install frontend dependencies (root)

```sh
npm install
```

### 2. Install backend dependencies

```sh
cd backend
npm install
```

### 3. Create database

```sql
CREATE DATABASE careflow_hub;
```

### 4. Run migrations and seed

```sh
cd backend
npm run prisma:migrate
npm run seed
```

### 5. Start backend

```sh
cd backend
npm run dev
```

Backend URLs:

- `http://localhost:3000`
- `http://localhost:3000/api`
- `http://localhost:3000/api/health`

### 6. Start frontend

```sh
npm run dev
```

Frontend URL:

- `http://localhost:8080`

## Scripts

### Frontend (root)

```sh
npm run dev
npm run build
npm run build:dev
npm run lint
npm run test
npm run test:watch
npm run preview
```

### Backend (`backend`)

```sh
npm run dev
npm run build
npm run start
npm run seed
npm run prisma:generate
npm run prisma:migrate
npm run prisma:studio
```

## API Overview

Primary API route groups:

- `/api/auth` - login, register, current user, logout
- `/api/profile` - profile fetch/update
- `/api/doctors` - doctor directory + admin doctor management
- `/api/appointments` - booking and appointment management
- `/api/medicines` - medicine inventory + categories + stats
- `/api/prescriptions` - prescriptions and prescription requests
- `/api/admin` - admin dashboard stats and analytics
- `/api/health` - health check

Implementation entrypoint: [backend/src/server.ts](backend/src/server.ts)

## Database Models

Defined in [backend/prisma/schema.prisma](backend/prisma/schema.prisma):

- `User`
- `Doctor`
- `Patient`
- `Pharmacist`
- `Appointment`
- `Prescription`
- `Medicine`
- `PrescriptionMedicine`
- `PrescriptionRequest`
- `PrescriptionRequestItem`
- `Review`
- `Specialty`

## Seeded Test Accounts

After `npm run seed` in `backend`:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@hospital.com` | `admin123` |
| Patient | `patient@hospital.com` | `patient123` |
| Patient | `emily@hospital.com` | `patient123` |
| Pharmacist | `pharmacy@hospital.com` | `pharm123` |

Doctor accounts are also seeded. See [backend/prisma/seed.ts](backend/prisma/seed.ts).

## Documentation

- [docs/README.md](docs/README.md) - documentation index
- [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) - complete setup walkthrough
- [docs/INSTALLATION_CHECKLIST.md](docs/INSTALLATION_CHECKLIST.md) - install checklist
- [docs/POSTGRESQL_SETUP.md](docs/POSTGRESQL_SETUP.md) - PostgreSQL setup guide
- [backend/README.md](backend/README.md) - backend API and DB details

## Troubleshooting

### Backend health check fails

```sh
curl http://localhost:3000/api/health
```

If it fails, ensure backend is running:

```sh
cd backend
npm run dev
```

### Prisma/database issues

```sh
cd backend
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

### Open Prisma Studio

```sh
cd backend
npm run prisma:studio
```

## Notes

- Frontend default API base is `http://localhost:3000/api`.
- Backend CORS origin is configurable via `FRONTEND_URL`.
- JWT tokens are used for authenticated routes.
