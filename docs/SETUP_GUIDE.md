# CareFlow Hub - Complete Setup Guide

## 🚀 System Architecture Overview

```
Frontend (React/TypeScript)
    ↓ (API Calls via Axios)
Backend (Node.js/Express)
    ↓ (Queries via Prisma ORM)
Database (PostgreSQL)
```

## 📋 Prerequisites & Installation

### 1. PostgreSQL Database Setup

**Windows Installation:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer
3. Set password for `postgres` user (remember this)
4. Default port: 5432
5. Verify installation:
   ```powershell
   psql --version
   ```

**Create Database:**
```sql
-- Open pgAdmin or use command line:
CREATE DATABASE careflow_hub;
```

### 2. Environment Setup

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub"

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET="your-secret-key-here-change-in-production"

# Frontend
VITE_API_URL="http://localhost:3000/api"
```

Create a `.env.local` file in `src/` (frontend):
```env
VITE_API_URL=http://localhost:3000/api
```

## 🔧 Project Structure

```
careflow-hub-main/
├── src/                          # React Frontend (existing)
│   ├── pages/
│   ├── components/
│   ├── contexts/
│   └── ...
├── backend/                      # Node.js Backend (to create)
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── middleware/
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env
│   └── package.json
└── ...
```

## 📦 Tech Stack Versions

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 25.6.1 | Backend runtime |
| Express.js | ^4.18.2 | Web framework |
| Prisma | ^5.0.0 | ORM |
| PostgreSQL | 15+ | Database |
| JWT | ^9.0.0 | Authentication |
| Axios | ^1.6.0 | HTTP client (frontend) |

## 🔐 API Architecture

### Base URL
```
http://localhost:3000/api
```

### Authentication Flow
1. User logs in: `POST /auth/login`
2. Server returns JWT token
3. Token stored in localStorage
4. Token sent in every request header: `Authorization: Bearer <token>`

### API Endpoints Structure
```
/api/auth/            - Authentication
/api/users/           - User management
/api/doctors/         - Doctor management
/api/patients/        - Patient management
/api/appointments/    - Appointment management
/api/medicines/       - Pharmacy inventory
/api/analytics/       - System statistics
/api/admin/           - Admin functions
```

## 🚀 Installation Steps

### Step 1: Install Backend Dependencies
```bash
cd backend
bun install
```

### Step 2: Setup Prisma
```bash
cd backend
bun run prisma migrate dev --name init
```

### Step 3: Install Frontend HTTP Client
```bash
# From root directory
bun add axios react-query
```

### Step 4: Start Backend
```bash
cd backend
bun run dev
```

### Step 5: Start Frontend (in new terminal)
```bash
bun dev
```

## 📱 Login Credentials (After Setup)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | admin123 |
| Patient | patient@hospital.com | patient123 |
| Doctor | doctor1@hospital.com | doctor123 |
| Pharmacist | pharmacy@hospital.com | pharm123 |

## 🔄 Database Schema Overview

### Core Tables
- `users` - All user accounts with roles
- `doctors` - Doctor profiles and specialties
- `patients` - Patient information
- `appointments` - Appointment bookings
- `medicines` - Pharmacy inventory
- `prescriptions` - Doctor-generated prescriptions
- `reviews` - Patient doctor reviews

## 🛠️ Common Commands

```bash
# Backend
bun run dev              # Start development server
bun run build            # Build for production
bun run prisma:studio   # Open Prisma Studio UI

# Frontend
bun dev                  # Start dev server
bun build                # Build production
bun test                 # Run tests

# Database
psql -U postgres        # Connect to PostgreSQL
\dt                     # List all tables
\q                      # Quit psql
```

## 📝 Important Notes

1. **Database Persistence**: All data is now persistent in PostgreSQL
2. **CORS**: Backend configured to accept requests from localhost:8080
3. **JWT Expiration**: Tokens valid for 24 hours
4. **Password Hashing**: All passwords hashed with bcrypt before storage
5. **Real-time Updates**: Use React Query for data synchronization

## ⚠️ Troubleshooting

### PostgreSQL Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in .env
- Ensure password is correct

### CORS Error
- Check backend CORS configuration
- Verify VITE_API_URL matches backend port

### Prisma Migration Error
- Delete `prisma/migrations` folder
- Run: `bun run prisma migrate dev --name init`

## 📚 Documentation Links

- PostgreSQL: https://www.postgresql.org/docs/
- Prisma: https://www.prisma.io/docs/
- Express.js: https://expressjs.com/
- JWT: https://jwt.io/

---

**Next Steps:** Follow the implementation plan below to setup each component.
