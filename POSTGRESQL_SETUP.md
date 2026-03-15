# PostgreSQL Installation - Step by Step

## Windows Installation (Easiest Method)

### Step 1: Download PostgreSQL
1. Go to https://www.postgresql.org/download/windows/
2. Click "Download the installer"
3. Download PostgreSQL 15 or higher (64-bit for Windows)

### Step 2: Run Installer
1. Double-click the downloaded `.exe` file
2. Click "Next" through the installation wizard
3. **Important: Remember the password you set for `postgres` user**
4. Keep default port: `5432`
5. Select all components
6. Click "Install"

### Step 3: Verify Installation
Open PowerShell and run:
```powershell
psql --version
```

You should see: `psql (PostgreSQL) 15.x ...`

### Step 4: Create Database
Open PowerShell and run:
```powershell
psql -U postgres
```

When prompted for password, enter the password you set during installation.

Then type:
```sql
CREATE DATABASE careflow_hub;
\q
```

Press `Ctrl+D` or type `\q` to quit.

---

## Environment Setup

### Backend Configuration

1. Open file: `d:\careflow-hub-main\backend\.env.example`

2. Copy content and create `d:\careflow-hub-main\backend\.env`

3. Update with your PostgreSQL password:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/careflow_hub"
PORT=3000
JWT_SECRET="hospital-secret-key-2026"
FRONTEND_URL="http://localhost:8080"
```

Replace `YOUR_PASSWORD` with the password you set during PostgreSQL installation.

---

## Backend Setup & Testing

### 1. Install Dependencies
```powershell
cd d:\careflow-hub-main\backend
bun install
```

### 2. Run Migrations
```powershell
bun run prisma:migrate
```

When asked for migration name, type: `init`

### 3. Seed Database (Create Test Data)
```powershell
bun run seed
```

### 4. Start Backend Server
```powershell
bun run dev
```

You should see:
```
╔════════════════════════════════════════╗
║       CareFlow Hub API Server         ║
║                                        ║
║  ✅ Server running on port 3000        ║
║  📍 http://localhost:3000              ║
║  🔗 API: http://localhost:3000/api     ║
╚════════════════════════════════════════╝
```

### 5. Test Backend API

In another PowerShell window, run:
```powershell
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@hospital.com","password":"admin123"}'
```

You should get back a JSON response with a token!

---

## Frontend Setup

### 1. Create Environment File
Create `d:\careflow-hub-main\src\.env.local`:
```env
VITE_API_URL=http://localhost:3000/api
```

### 2. Install Axios (HTTP Client)
```powershell
cd d:\careflow-hub-main
bun add axios
```

### 3. Start Frontend Dev Server (in new terminal)
```powershell
cd d:\careflow-hub-main
bun dev
```

---

## Test Everything

1. **Backend running?** → http://localhost:3000/api/health (should return `{status: "OK"}`)
2. **Frontend running?** → http://localhost:8080 (should show login page)
3. **Login works?** → Use credentials below ✓

---

## Test User Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | admin123 |
| Patient | patient@hospital.com | patient123 |
| Doctor | doctor1@hospital.com | doctor123 |
| Pharmacist | pharmacy@hospital.com | pharm123 |

---

## Common Issues

### Error: "Can't find psql"
```powershell
# Add PostgreSQL to PATH
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
psql --version
```

### Error: "Database already exists"
```powershell
psql -U postgres
DROP DATABASE careflow_hub;
CREATE DATABASE careflow_hub;
\q
```

### Error: "CONNECTION REFUSED"
1. Check PostgreSQL is running
2. Verify DATABASE_URL in `.env`
3. Check password is correct

### Error: "Port 3000 already in use"
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## Architecture Overview

```
Your PC
├── PostgreSQL (Port 5432)
│   └── careflow_hub database
├── Backend Server (Port 3000)
│   └── Express + Prisma
└── Frontend Dev Server (Port 8080)
    └── React + Vite

Data Flow:
Frontend (8080) → Backend API (3000) → PostgreSQL (5432)
```

---

## Next: Dashboard Implementation

Once everything is running, you need to implement:

1. ✅ **Patient Dashboard**
   - Search doctors
   - Book appointments
   - View prescriptions

2. ✅ **Doctor Dashboard**
   - View appointments
   - Confirm/decline
   - Manage availability

3. ✅ **Admin Dashboard**
   - View statistics
   - Manage doctors
   - Monitor system

4. ✅ **Pharmacy Dashboard**
   - Manage inventory
   - Track prescriptions

---

**Ready? Let's proceed!** 🚀
