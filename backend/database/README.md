# WorkKeeper Database Setup

## Prerequisites

- PostgreSQL 13 or newer installed and running
- pgAdmin **or** the `psql` CLI

## Files in this folder

| File                      | Purpose                                                            |
|---------------------------|--------------------------------------------------------------------|
| `workkeeper_database.sql` | **The one file you need.** Complete database: all 18 tables + all seed data (admin + 35 employees, shifts, holidays, leave configs/balances) + the EF migration record. Verified working. |
| `setup_database.bat`      | Windows one-click setup (creates the DB + runs the SQL file).      |
| `setup_database.ps1`      | PowerShell version of the same.                                    |

## Setup - 3 ways (pick one)

### Way 1 - pgAdmin (paste the query)

1. Open pgAdmin, connect to your PostgreSQL server.
2. Right-click **Databases -> Create -> Database...**, name it `workkeeper`.
3. Select the new `workkeeper` database -> open the **Query Tool**.
4. Open `workkeeper_database.sql`, copy everything **below the dashed line**
   in the file's header, paste it, and run (F5).

### Way 2 - psql CLI (one command)

```bash
psql -U postgres -c "CREATE DATABASE workkeeper;"
psql -U postgres -d workkeeper -f workkeeper_database.sql
```

### Way 3 - one-click script

Double-click `setup_database.bat` (or run `setup_database.ps1`).
It asks for your `postgres` password and does everything.

## Connect the backend

In `backend/src/WorkKeeper.Api/appsettings.Development.json`, set the password
in the connection string:

```json
"DefaultConnection": "Host=localhost;Port=5432;Database=workkeeper;Username=postgres;Password=YOUR_PASSWORD"
```

Then start the backend (`dotnet run` in `backend/src/WorkKeeper.Api`).
It detects the database is already built and connects straight away.

> If you skip this folder entirely and just point the backend at an **empty**
> `workkeeper` database, the backend builds the schema and seeds the data
> itself on first run. `workkeeper_database.sql` is simply the
> "paste one query" shortcut.

## Test login credentials

| Role     | Email                     | Password       |
|----------|---------------------------|----------------|
| Admin    | `admin@example.com`       | `Admin@123`    |
| Employee | `amit.shah@example.com`   | `Password@123` |
| Employee | any other seeded employee | `Password@123` |

## Troubleshooting

### "password authentication failed for user postgres"
The password in `appsettings.Development.json` does not match your PostgreSQL
`postgres` password. Fix the connection string.

### "database workkeeper already exists"
Either use it as-is, or drop and recreate:
```sql
DROP DATABASE IF EXISTS workkeeper;
CREATE DATABASE workkeeper;
```

### "permission denied to create database"
Run as a PostgreSQL user that has the CREATEDB privilege (e.g. `postgres`).
