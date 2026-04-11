# PostgreSQL 15 Installation for CareFlow Hub

## 🔧 Manual Installation (Recommended)

Since PostgreSQL requires setting a database password during installation, we need to do it manually.

### Step 1: Download PostgreSQL

1. Open your browser and go to: https://www.postgresql.org/download/windows/
2. Click the big **"Download the installer"** button
3. Choose **PostgreSQL 15** (64-bit for Windows)
4. Save the file (usually `postgresql-15.x-windows-x64.exe`)

### Step 2: Run the Installer

1. Double-click the downloaded `.exe` file
2. Click **Next** through the welcome screen
3. Choose installation directory (default is fine): `C:\Program Files\PostgreSQL\15`
4. Click **Next**

### Step 3: Choose Components

- Keep all components selected (Server, pgAdmin, Stack Builder, etc.)
- Click **Next**

### Step 4: Data Directory

- Default location is fine: `C:\Program Files\PostgreSQL\15\data`
- Click **Next**

### Step 5: Set PostgreSQL Password

⚠️ **IMPORTANT**: Remember this password - you'll need it for the database connection!

**Use this password:** `postgres123`

- Enter password: `postgres123`
- Confirm password: `postgres123`
- Click **Next**

### Step 6: Port Configuration

- Keep default port: **5432**
- Click **Next**

### Step 7: Locale

- Default locale is fine
- Click **Next**

### Step 8: Ready to Install

- Review settings
- Click **Install**
- Wait for installation to complete (5-10 minutes)

### Step 9: Finish

- Uncheck "Launch Stack Builder" (optional)
- Click **Finish**

---

## ✅ Verify Installation

Open PowerShell and run:

```powershell
psql --version
```

You should see something like: `psql (PostgreSQL) 15.16`

If not, add PostgreSQL to PATH:

```powershell
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
psql --version
```

---

## 📋 Next Steps (After Installation)

Once PostgreSQL is installed and verified, run these commands:

### 1. Create Database

```powershell
psql -U postgres
```

When prompted, enter password: `postgres123`

Then in PostgreSQL prompt, type:

```sql
CREATE DATABASE careflow_hub;
\q
```

### 2. Configure Backend

Open: `d:\careflow-hub-main\backend\.env`

Update with your password:

```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/careflow_hub"
PORT=3000
JWT_SECRET="hospital-secret-key-2026"
FRONTEND_URL="http://localhost:8080"
```

### 3. Setup Backend

```powershell
cd d:\careflow-hub-main\backend
bun install
bun run prisma:migrate
bun run seed
```

### 4. Start Backend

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

---

## 🆘 Troubleshooting

### "psql" not found

Add PostgreSQL to PATH:

```powershell
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
```

### Can't connect to database

1. Verify PostgreSQL is running:
   ```powershell
   # Open Services (services.msc) and look for "postgresql-x64-15"
   # Should be "Running"
   ```

2. Check password is correct
3. Verify port 5432 is available

### Migration fails

1. Make sure database exists:
   ```powershell
   psql -U postgres
   \l
   # Should see careflow_hub in the list
   ```

2. Reset database:
   ```powershell
   psql -U postgres
   DROP DATABASE careflow_hub;
   CREATE DATABASE careflow_hub;
   \q
   ```

3. Run migrations again:
   ```powershell
   bun run prisma:migrate
   ```

---

## 📞 When You're Ready

**Tell me when you've:**

1. ✅ Downloaded PostgreSQL
2. ✅ Run the installer
3. ✅ Created the database
4. ✅ Configured `.env` file

**Then I can:**

1. Help you run migrations
2. Setup the backend
3. Test API endpoints
4. Implement dashboards

---

**Ready? Download PostgreSQL from:** https://www.postgresql.org/download/windows/
