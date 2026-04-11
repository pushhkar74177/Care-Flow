# CareFlow Hub - Backend API

Complete REST API for Hospital Management System built with Node.js, Express, and Prisma.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Database Schema](#database-schema)

## 📦 Prerequisites

- **Node.js 20+** (already installed)
- **PostgreSQL 14+** (need to install)
- **Bun** (optional, but recommended)

## 🚀 Installation

### Step 1: Install Dependencies

```bash
cd backend
bun install
# or with npm:
npm install
```

### Step 2: Create Environment File

Copy `.env.example` to `.env` and update with your database credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub"
PORT=3000
JWT_SECRET="your-secret-key-here"
FRONTEND_URL="http://localhost:8080"
```

## 🗄️ Database Setup

### Step 1: Install PostgreSQL

**Windows:**
1. Download from: https://www.postgresql.org/download/windows/
2. Run installer
3. Set password for `postgres` user
4. Remember the password - you'll need it

**Verify Installation:**
```bash
psql --version
```

### Step 2: Create Database

Open Command Prompt or PowerShell:

```bash
psql -U postgres
```

Then type:
```sql
CREATE DATABASE careflow_hub;
\q
```

### Step 3: Setup Prisma Migrations

```bash
cd backend
bun run prisma:migrate
```

Or if you want to use npm:
```bash
npm run prisma:migrate
```

### Step 4: (Optional) Seed Database with Sample Data

```bash
bun run seed
```

This will create:
- 1 Admin user
- 1 Pharmacist user
- 2 Patient users
- 20 Doctor users
- 12 Medicine items
- Sample appointments

## 🏃 Running the Server

### Development Mode (with auto-reload)

```bash
bun run dev
```

### Production Mode

```bash
bun run build
bun run start
```

### Expected Output

```
╔════════════════════════════════════════╗
║       CareFlow Hub API Server         ║
║                                        ║
║  ✅ Server running on port 3000        ║
║  📍 http://localhost:3000              ║
║  🔗 API: http://localhost:3000/api     ║
║                                        ║
╚════════════════════════════════════════╝
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | Login user | ❌ |
| POST | `/api/auth/register` | Register new user | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| POST | `/api/auth/logout` | Logout | ✅ |

### Doctors

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/doctors` | List all doctors | ❌ |
| GET | `/api/doctors/id/:id` | Get doctor by ID | ❌ |
| GET | `/api/doctors/user/:userId` | Get doctor by user ID | ✅ |
| GET | `/api/doctors/specialties` | Get all specialties | ❌ |
| PUT | `/api/doctors/:id` | Update doctor | ✅ |
| POST | `/api/doctors` | Add new doctor | ✅ (Admin) |
| DELETE | `/api/doctors/:id` | Delete doctor | ✅ (Admin) |

### Appointments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/appointments/my` | Get my appointments | ✅ |
| GET | `/api/appointments` | Get all appointments | ✅ (Admin) |
| POST | `/api/appointments/book` | Book appointment | ✅ (Patient) |
| PUT | `/api/appointments/:id` | Update appointment | ✅ |
| DELETE | `/api/appointments/:id` | Cancel appointment | ✅ |
| GET | `/api/appointments/stats` | Get appointment stats | ✅ (Admin) |

### Medicines

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/medicines` | List medicines | ❌ |
| GET | `/api/medicines/id/:id` | Get medicine by ID | ❌ |
| GET | `/api/medicines/categories` | Get categories | ❌ |
| POST | `/api/medicines` | Create medicine | ✅ (Pharmacist/Admin) |
| PUT | `/api/medicines/:id` | Update medicine | ✅ (Pharmacist/Admin) |
| DELETE | `/api/medicines/:id` | Delete medicine | ✅ (Pharmacist/Admin) |
| GET | `/api/medicines/stats` | Get inventory stats | ✅ (Pharmacist/Admin) |

### Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/stats` | Dashboard statistics | ✅ (Admin) |
| GET | `/api/admin/doctors/performance` | Doctor performance | ✅ (Admin) |
| GET | `/api/admin/appointments/analytics` | Appointment analytics | ✅ (Admin) |
| GET | `/api/admin/activity` | Recent activity | ✅ (Admin) |
| GET | `/api/admin/overview` | System overview | ✅ (Admin) |

### Prescriptions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/prescriptions/patient` | Get patient prescriptions | ✅ (Patient) |
| GET | `/api/prescriptions` | Get all prescriptions | ✅ (Admin/Pharmacist) |
| POST | `/api/prescriptions` | Create prescription | ✅ (Doctor) |
| GET | `/api/prescriptions/:id` | Get prescription by ID | ✅ |

## 🔐 Authentication

### Login Request

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "admin123"
}
```

### Login Response

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id",
    "email": "admin@hospital.com",
    "name": "Sarah Mitchell",
    "role": "ADMIN"
  }
}
```

### Using Token

Add to every authenticated request:

```
Authorization: Bearer <token>
```

## 📊 Database Schema

### Users Table
- Centralized authentication
- Roles: ADMIN, DOCTOR, PATIENT, PHARMACIST

### Doctor Table
- Linked to Users (one-to-one)
- Specialty, experience, ratings
- Status: AVAILABLE, BUSY, ON_LEAVE

### Patient Table
- Linked to Users (one-to-one)
- Age, gender, contact info
- Medical history

### Appointment Table
- Links Doctor & Patient
- Status: PENDING, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW
- Follow-up tracking

### Medicine Table
- Medicine inventory
- Status: IN_STOCK, OUT_OF_STOCK, RESTOCKING
- Prescription requirements

### Prescription Table
- Links Appointment & Patient
- Medicine prescriptions with quantity
- Doctor notes

## 🛠️ Common Commands

```bash
# Development
bun run dev                 # Start dev server with auto-reload

# Database
bun run prisma:migrate     # Run migrations
bun run prisma:studio     # Open Prisma Studio (GUI)
bun run seed               # Seed database with sample data

# Build
bun run build              # Build for production
bun run start              # Start production server

# Database Access
psql -U postgres -d careflow_hub    # Connect to database
\dt                                  # List tables
\q                                   # Quit psql
```

## 📝 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | admin123 |
| Doctor | doctor1@hospital.com | doctor123 |
| Patient | patient@hospital.com | patient123 |
| Pharmacist | pharmacy@hospital.com | pharm123 |

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Database Connection Error

1. Verify PostgreSQL is running:
   ```bash
   psql --version
   ```

2. Check DATABASE_URL in .env:
   ```
   postgresql://postgres:password@localhost:5432/careflow_hub
   ```

3. Ensure database exists:
   ```bash
   psql -U postgres -l
   ```

### Prisma Migration Error

```bash
cd backend

# Reset database (WARNING: Deletes all data)
bun run prisma migrate reset

# Or migrate from scratch
rm -r prisma/migrations
bun run prisma:migrate
```

## 📚 Documentation Links

- PostgreSQL: https://www.postgresql.org/docs/
- Prisma: https://www.prisma.io/docs/
- Express.js: https://expressjs.com/
- JWT: https://jwt.io/

## 🔄 Development Workflow

1. Start PostgreSQL service
2. Configure `.env` file
3. Run Prisma migrations: `bun run prisma:migrate`
4. Seed database: `bun run seed`
5. Start server: `bun run dev`
6. Test API endpoints

## 📄 License

This project is part of CareFlow Hub Hospital Management System.

---

**Questions?** Check the main [SETUP_GUIDE.md](../docs/SETUP_GUIDE.md) in the docs folder.
