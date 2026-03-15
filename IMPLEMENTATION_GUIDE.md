# 🏥 CareFlow Hub - Complete Implementation Guide

## 📖 Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Step-by-Step Setup](#step-by-step-setup)
4. [Database Configuration](#database-configuration)
5. [Backend API](#backend-api)
6. [Frontend Integration](#frontend-integration)
7. [Running the Complete System](#running-the-complete-system)
8. [Testing](#testing)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 System Overview

CareFlow Hub is a Hospital Management System with:
- **4 separate dashboards** (Admin, Doctor, Patient, Pharmacist)
- **Real-time appointment management**
- **Medicine inventory tracking**
- **Doctor performance analytics**
- **Professional, minimal UI** with no heavy gradients

### Key Features

✅ **Patient Dashboard**
- Search doctors by specialty (10 specialties)
- View doctor profiles with ratings
- Book, reschedule, cancel appointments
- View prescribed medicines
- View appointment history

✅ **Doctor Dashboard**
- Manage appointment requests
- Confirm/decline appointments
- Update availability status
- View daily schedule
- Track patient history
- Flag follow-ups

✅ **Admin Dashboard**
- System statistics
- Doctor management
- Appointment oversight
- Pharmacy management
- Performance analytics
- Real-time monitoring

✅ **Pharmacy Dashboard**
- Medicine inventory management
- Stock tracking
- Medicine demand analytics
- Prescription linking

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)            │
│              Port 8080 (Vite Development Server)            │
└─────────────────────────────────────────────────────────────┘
                            ↓ (HTTP /API calls via Axios)
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js + Express)              │
│ Port 3000 (REST API with JWT Authentication)               │
│ ├─ Authentication Routes                                    │
│ ├─ Doctor Management                                        │
│ ├─ Appointment Scheduling                                  │
│ ├─ Pharmacy Management                                      │
│ ├─ Admin Analytics                                          │
│ └─ Prescription Handling                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓ (SQL queries via Prisma ORM)
┌─────────────────────────────────────────────────────────────┐
│                     DATABASE (PostgreSQL)                   │
│             Port 5432 (Persistent Data Storage)             │
│ ├─ Users (Admin, Doctor, Patient, Pharmacist)             │
│ ├─ Doctors (Profiles, Specialties, Ratings)               │
│ ├─ Patients (Age, Gender, Medical History)                │
│ ├─ Appointments (Status, Dates, Notes)                    │
│ ├─ Medicines (Inventory, Stock, Demand)                   │
│ ├─ Prescriptions (Doctor-to-Patient medicine orders)      │
│ └─ Reviews (Patient ratings for doctors)                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Step-by-Step Setup

### Phase 1: Database Setup (PostgreSQL)

#### Windows Installation

1. **Download PostgreSQL**
   - Go to: https://www.postgresql.org/download/windows/
   - Download version 15 or 16

2. **Run Installer**
   - Run the `.exe` file
   - Choose installation directory
   - **IMPORTANT**: Note the password you set for `postgres` user

3. **Verify Installation**
   ```powershell
   psql --version
   ```

4. **Create Database**
   
   Open Command Prompt or PowerShell:
   ```powershell
   psql -U postgres
   ```
   
   Then in the psql prompt:
   ```sql
   CREATE DATABASE careflow_hub;
   \q
   ```

5. **Verify Database Created**
   ```powershell
   psql -U postgres -l
   ```
   
   You should see `careflow_hub` in the list.

---

### Phase 2: Backend Setup

#### 1. Navigate to Backend Directory

```powershell
cd d:\careflow-hub-main\backend
```

#### 2. Configure Environment

Create `.env` file:

```powershell
# Copy from example
Copy-Item .env.example .env

# Edit .env with your database password
```

Edit `backend\.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub"
PORT=3000
NODE_ENV=development
JWT_SECRET="your-secret-key-change-in-production"
FRONTEND_URL="http://localhost:8080"
```

**Replace `YOUR_PASSWORD`** with the password you set during PostgreSQL installation.

#### 3. Install Dependencies

```powershell
bun install
```

#### 4. Setup Database with Prisma

```powershell
bun run prisma:migrate
```

This will:
- Create all database tables
- Setup relationships
- Initialize schema

#### 5. Seed Sample Data (Optional but Recommended)

```powershell
bun run seed
```

This creates:
- Admin user: `admin@hospital.com` / `admin123`
- Pharmacist user: `pharmacy@hospital.com` / `pharm123`
- 2 Patient users: `patient@hospital.com` / `patient123`
- 20 Doctors across 10 specialties
- 12 medicines
- Sample appointments

#### 6. Start Backend Server

```powershell
bun run dev
```

✅ You should see:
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

---

### Phase 3: Frontend Integration

The frontend has already been modified to use the API. Here's what was configured:

#### API Service (axios)

Frontend communicates with backend via HTTP:

```typescript
// All requests go to http://localhost:3000/api
const API_URL = "http://localhost:3000/api"
```

#### Environment File

Frontend uses `.env.local`:
```env
VITE_API_URL=http://localhost:3000/api
```

#### Authentication Flow

1. User logs in with email/password
2. Backend verifies credentials
3. Backend returns JWT token
4. Token stored in `localStorage`
5. Token sent with every API request

---

### Phase 4: Start Frontend

In a **NEW terminal** (keep backend running):

```powershell
cd d:\careflow-hub-main
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
bun dev
```

✅ Frontend should be at: `http://localhost:8080`

---

## 🗄️ Database Configuration

### PostgreSQL Connection

```
postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub
```

**Connection Details:**
- Host: `localhost`
- Port: `5432` (default)
- Username: `postgres`
- Password: (what you set during installation)
- Database: `careflow_hub`

### View Database in Prisma Studio

```powershell
cd backend
bun run prisma:studio
```

Opens GUI at `http://localhost:5555` where you can:
- Browse all data
- Add/edit records
- See relationships
- Execute raw queries

---

## 🔌 Backend API

### Base URL
```
http://localhost:3000/api
```

### Key Endpoints

#### Authentication
```
POST   /auth/login          - Login user
POST   /auth/register       - Register new user
GET    /auth/me             - Get current user (requires token)
POST   /auth/logout         - Logout
```

#### Doctors
```
GET    /doctors             - List all doctors
GET    /doctors?specialty=Cardiology  - Filter by specialty
GET    /doctors/id/:id      - Get doctor details
GET    /doctors/specialties - Get all specialties
PUT    /doctors/:id         - Update doctor profile (doctor/admin only)
POST   /doctors             - Add doctor (admin only)
DELETE /doctors/:id         - Remove doctor (admin only)
```

#### Appointments
```
GET    /appointments/my     - Get my appointments
POST   /appointments/book   - Book appointment
PUT    /appointments/:id    - Update appointment status
DELETE /appointments/:id    - Cancel appointment
GET    /appointments        - Get all appointments (admin only)
GET    /appointments/stats  - Appointment statistics (admin only)
```

#### Medicines
```
GET    /medicines                 - List medicines
GET    /medicines?category=Pain   - Filter by category
POST   /medicines                 - Create medicine (pharmacist/admin)
PUT    /medicines/:id             - Update medicine
DELETE /medicines/:id             - Delete medicine
GET    /medicines/stats           - Inventory stats
```

#### Admin
```
GET    /admin/stats               - Dashboard statistics
GET    /admin/doctors/performance - Doctor metrics
GET    /admin/appointments/analytics - Appointment trends
GET    /admin/activity            - Recent activity log
```

#### Prescriptions
```
GET    /prescriptions/patient     - Get my prescriptions (patient)
POST   /prescriptions             - Create prescription (doctor)
GET    /prescriptions             - View all (admin/pharmacist)
GET    /prescriptions/:id         - View specific prescription
```

### API Request Example

```javascript
// Login
const response = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'patient@hospital.com',
    password: 'patient123'
  })
});

const { token, user } = await response.json();

// Use in subsequent requests
const doctors = await fetch('http://localhost:3000/api/doctors', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

## 🎨 Frontend Integration

### Updated React Context (AuthContext.ts)

Now uses backend API instead of mock data:

```typescript
const login = async (email: string, password: string) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (response.ok) {
    const { token, user } = await response.json();
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }
};
```

### Axios HTTP Client

Frontend uses Axios for clean API calls:

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.VITE_API_URL
});

// Auto-attach token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## ▶️ Running the Complete System

### Terminal 1 - PostgreSQL
```powershell
# PostgreSQL runs as a Windows Service (should auto-start)
# Verify it's running:
pg_isready
```

### Terminal 2 - Backend Server
```powershell
cd d:\careflow-hub-main\backend
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
bun run dev

# Expected output:
# ✅ Server running on port 3000
```

### Terminal 3 - Frontend Server
```powershell
cd d:\careflow-hub-main
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
bun dev

# Expected output:
# ➜  Local:   http://localhost:8080/
```

### Browser
Open: `http://localhost:8080`

---

## 🧪 Testing

### Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | admin123 |
| Doctor | doctor1@hospital.com | doctor123 |
| Patient | patient@hospital.com | patient123 |
| Pharmacist | pharmacy@hospital.com | pharm123 |

### Test Workflow

1. **Login as Patient**
   - Click "Login" → Enter patient@hospital.com / patient123
   - Search doctors by specialty
   - View doctor profiles
   - Book appointment

2. **Login as Doctor**
   - Click "Login" → Enter doctor1@hospital.com / doctor123
   - View appointment requests
   - Confirm/decline appointments
   - Update availability

3. **Login as Admin**
   - Click "Login" → Enter admin@hospital.com / admin123
   - View system statistics
   - Manage doctors
   - Monitor appointments
   - View analytics

4. **Login as Pharmacist**
   - Click "Login" → Enter pharmacy@hospital.com / pharm123
   - Manage medicine inventory
   - View prescription requests
   - Update stock levels

---

## 🐛 Troubleshooting

### Issue: PostgreSQL Connection Failed

**Error:** `Error: connect ECONNREFUSED`

**Solution:**
1. Verify PostgreSQL is running:
   ```powershell
   pg_isready
   ```
2. If not running, start it:
   - Open Services (services.msc)
   - Find "postgresql-x64-15" (or your version)
   - Right-click → Start

3. Check DATABASE_URL in `.env`:
   ```
   postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub
   ```

### Issue: Port 3000 Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with number from above)
taskkill /PID <PID> /F

# Try running backend again
bun run dev
```

### Issue: Prisma Migration Failed

**Error:** `Migration failed`

**Solution:**
```powershell
cd backend

# Option 1: Reset database (deletes all data - only for development)
bun run prisma migrate reset

# Option 2: Manual reset
del .\prisma\migrations\*
bun run prisma:migrate
```

### Issue: Frontend Can't Connect to Backend

**Error:** `Failed to fetch from http://localhost:3000/api`

**Solution:**
1. Verify backend is running on port 3000
2. Check CORS is enabled in `backend/src/server.ts`:
   ```typescript
   app.use(cors({
     origin: 'http://localhost:8080',
     credentials: true,
   }));
   ```
3. Check firewall isn't blocking port 3000

### Issue: Can't Login

**Error:** `Invalid email or password`

**Solution:**
1. Verify database was seeded:
   ```powershell
   cd backend
   bun run seed
   ```

2. Check credentials:
   - Admin: `admin@hospital.com` / `admin123`
   - Patient: `patient@hospital.com` / `patient123`
   - Doctor: `doctor1@hospital.com` / `doctor123`
   - Pharmacist: `pharmacy@hospital.com` / `pharm123`

3. Verify backend is running and database connection works

---

## 📊 Database Tables

### Users
```sql
id | email | password_hash | name | role | createdAt | updatedAt
```

### Doctors
```sql
id | userId | specialty | experience | bio | avatar | rating | totalRatings | status | isActive
```

### Patients
```sql
id | userId | age | gender | phone | address | medicalHistory
```

### Appointments
```sql
id | patientId | doctorId | date | status | notes | followUpRequired
```

### Medicines
```sql
id | name | category | stock | status | price | prescriptionRequired | demand
```

### Prescriptions
```sql
id | appointmentId | patientId | notes
```

### PrescriptionMedicines (Joint Table)
```sql
id | prescriptionId | medicineId | quantity | instructions
```

---

## 📚 Additional Resources

- **PostgreSQL Documentation:** https://www.postgresql.org/docs/
- **Prisma Documentation:** https://www.prisma.io/docs/
- **Express.js Guide:** https://expressjs.com/
- **React Documentation:** https://react.dev/
- **Vite Documentation:** https://vitejs.dev/

---

## ✅ Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `careflow_hub` created
- [ ] Backend `.env` configured with correct password
- [ ] Prisma migrations run: `bun run prisma:migrate`
- [ ] Database seeded: `bun run seed`
- [ ] Backend server running on port 3000
- [ ] Frontend server running on port 8080
- [ ] Can login with test credentials
- [ ] API endpoints responding with correct data

---

## 🎉 You're Ready!

Your complete Hospital Management System is now running with:
- ✅ Database persistence
- ✅ RESTful API backend
- ✅ Role-based authentication
- ✅ Four dedicated dashboards
- ✅ Complete appointment management
- ✅ Medicine inventory system
- ✅ Professional UI

**Next:** Start using the system by logging in at `http://localhost:8080`

---

**Questions or Issues?** Check the individual README files:
- Backend: [backend/README.md](./backend/README.md)
- Frontend: [README.md](./README.md)
