# Reset PostgreSQL Password (Windows)

## 🔐 The Issue
Your PostgreSQL installation exists, but the password isn't `postgres123`.

## ✅ Solution: Reset the Password

### Option 1: Use pgAdmin 4 (Easiest)

1. **Open pgAdmin 4** (Search for "pgAdmin" in Windows Start menu)
2. When it opens in your browser, you may need to set a master password (just for pgAdmin itself)
3. Right-click "Servers" → "Register" → "Server"
4. **BUT FIRST** - try clicking on "PostgreSQL 15" if it's already listed
5. If it asks for password, you'll need Option 2

---

### Option 2: Edit PostgreSQL Authentication (Recommended)

This temporarily allows passwordless local access so you can reset it.

#### Step 1: Stop PostgreSQL Service
```powershell
Stop-Service postgresql-x64-15
```

#### Step 2: Edit `pg_hba.conf`
```powershell
notepad "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
```

#### Step 3: Find these lines (near the bottom):
```
# IPv4 local connections:
host    all             all             127.0.0.1/32            scram-sha-256
# IPv6 local connections:
host    all             all             ::1/128                 scram-sha-256
```

#### Step 4: Change to:
```
# IPv4 local connections:
host    all             all             127.0.0.1/32            trust
# IPv6 local connections:
host    all             all             ::1/128                 trust
```

**Save and close Notepad**

#### Step 5: Start PostgreSQL Service
```powershell
Start-Service postgresql-x64-15
```

#### Step 6: Change the Password (no password needed now!)
```powershell
psql -U postgres -c "ALTER USER postgres PASSWORD 'postgres123';"
```

#### Step 7: Revert `pg_hba.conf` back to original
```powershell
notepad "C:\Program Files\PostgreSQL\15\data\pg_hba.conf"
```

Change `trust` back to `scram-sha-256` for both lines (Step 3).

**Save and close Notepad**

#### Step 8: Restart PostgreSQL
```powershell
Restart-Service postgresql-x64-15
```

#### Step 9: Test new password
```powershell
$env:PGPASSWORD="postgres123"; psql -U postgres -c "SELECT version();"
```

You should see the PostgreSQL version!

---

### Option 3: Reinstall PostgreSQL (Last Resort)

If the above doesn't work:
1. Uninstall PostgreSQL from Windows Settings → Apps
2. Delete `C:\Program Files\PostgreSQL` folder
3. Reinstall from https://www.postgresql.org/download/windows/
4. This time, carefully set password to: `postgres123`

---

## 🚀 After Password Reset

Once password is `postgres123`, run:

```powershell
cd D:\careflow-hub-main
.\setup-postgresql.bat
```

This will:
- Create the `careflow_hub` database
- Test the connection
- Display next steps

---

## 📞 Quick Test

After resetting, verify with:
```powershell
$env:PGPASSWORD="postgres123"
psql -U postgres -c "\l"
```

You should see a list of databases!
