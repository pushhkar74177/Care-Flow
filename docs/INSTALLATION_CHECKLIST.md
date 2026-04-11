# PostgreSQL Installation Checklist ✅

## 📋 Step-by-Step Installation

### ☐ Step 1: Download PostgreSQL
- [ ] Open: https://www.postgresql.org/download/windows/
- [ ] Click: "Download the installer"
- [ ] Choose: PostgreSQL 15 (64-bit for Windows x64)
- [ ] File size: approximately 344 MB
- [ ] Location: Downloads folder is fine

### ☐ Step 2: Run PostgreSQL Installer
- [ ] Double-click the `.exe` file
- [ ] Click "Next" at welcome screen
- [ ] Choose installation path (default: `C:\Program Files\PostgreSQL\15`)
- [ ] Click "Next"

### ☐ Step 3: Select Components
- [ ] Keep all checked: PostgreSQL Server, pgAdmin 4, Stack Builder
- [ ] Click "Next"

### ☐ Step 4: Set Data Directory
- [ ] Default location: `C:\Program Files\PostgreSQL\15\data`
- [ ] Click "Next"

### ☐ Step 5: **SET PASSWORD** (CRITICAL!)
- [ ] Enter: `postgres123`
- [ ] Confirm: `postgres123`
- [ ] WRITE THIS DOWN: `postgres123`
- [ ] Click "Next"

### ☐ Step 6: Port Configuration
- [ ] Port: `5432` (DEFAULT - DON'T CHANGE)
- [ ] Click "Next"

### ☐ Step 7: Locale
- [ ] Keep default selected
- [ ] Click "Next"

### ☐ Step 8: Ready to Install
- [ ] Review all settings
- [ ] Click "Install"
- [ ] **WAIT** for installation (5-10 minutes)
- [ ] Installation should show: "Setup has completed successfully"
- [ ] Click "Finish"

---

## ✅ Verify Installation (Do This After Installation)

Open PowerShell and run:

```powershell
psql --version
```

**Expected output:**
```
psql (PostgreSQL) 15.x
```

**If error "psql not found":**
```powershell
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
psql --version
```

---

## 🗄️ Create Database

### Step 1: Connect to PostgreSQL
```powershell
psql -U postgres
```

### Step 2: Enter Password
When prompted: Type `postgres123` (the password you set)

### Step 3: Create Database
You should now see: `postgres=#`

Then type:
```
CREATE DATABASE careflow_hub;
```

### Step 4: Verify
```
\l
```

You should see `careflow_hub` in the list of databases.

### Step 5: Exit
```
\q
```

---

## 📝 Configure Backend

### File: `d:\careflow-hub-main\backend\.env`

Copy this exactly (don't change any passwords yet):

```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/careflow_hub"
PORT=3000
JWT_SECRET="hospital-secret-key-2026"
FRONTEND_URL="http://localhost:8080"
NODE_ENV=development
```

**If you used a different password**, replace `postgres123` with YOUR password.

---

## 🚀 Setup Backend (After `.env` is created)

### Open PowerShell and run:

```powershell
cd d:\careflow-hub-main\backend
```

Then:

```powershell
bun install
```

Wait for completion...

Then:

```powershell
bun run prisma:migrate
```

When asked: "Enter a name for the new migration" → Type: `init`

Then:

```powershell
bun run seed
```

This creates test data (users, doctors, medicines, etc.)

---

## ▶️ Start Backend Server

```powershell
bun run dev
```

**You should see:**
```
╔════════════════════════════════════════╗
║       CareFlow Hub API Server         ║
║                                        ║
║  ✅ Server running on port 3000        ║
║  📍 http://localhost:3000              ║
║  🔗 API: http://localhost:3000/api     ║
╚════════════════════════════════════════╝
```

---

## 🧪 Test Backend

Open another PowerShell window and run:

```powershell
curl -X POST http://localhost:3000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@hospital.com","password":"admin123"}'
```

**You should get back a long JSON response with a `token`!**

---

## ✅ Checklist Summary

- [ ] Downloaded PostgreSQL 15
- [ ] Ran the installer
- [ ] Set password to `postgres123`
- [ ] Port is `5432`
- [ ] Verified with `psql --version`
- [ ] Created `careflow_hub` database
- [ ] Created `backend/.env` file
- [ ] Ran `bun install` in backend folder
- [ ] Ran `bun run prisma:migrate`
- [ ] Ran `bun run seed`
- [ ] Started backend with `bun run dev`
- [ ] Backend shows "Server running on port 3000"
- [ ] Tested login with curl (got token back)

---

## 🎉 YOU'RE READY!

Once all checkboxes are done:

1. **Tell me:** "PostgreSQL is set up and backend is running"
2. **I'll help:** Test frontend connection
3. **Then:** Implement all 4 dashboards

---

## 📞 Need Help?

Check these files:
- `POSTGRESQL_MANUAL_INSTALL.md` - Detailed troubleshooting
- `POSTGRES_QUICK_GUIDE.txt` - Quick reference
- `SETUP_GUIDE.md` - Complete system guide

---

**Start here:** Download from https://www.postgresql.org/download/windows/
