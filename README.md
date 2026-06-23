# WorkKeeper

HR / attendance management app. React + TypeScript frontend, ASP.NET Core 8 backend, PostgreSQL.

## Layout

```
backend/   .NET 8 Web API (Controllers, EF Core, Postgres via Npgsql)
frontend/  React 18 + Vite + Tailwind + Zustand
```

## Prerequisites

- .NET SDK 8
- Node.js 18+
- PostgreSQL 13+ (any host — local or remote)

## Database

Create an empty database and a user that can own it:

```sql
CREATE DATABASE workkeeper;
```

Tables are created automatically on first backend start (EF Core migrations + seed).

## Configuration

The backend reads its connection string from, in priority order:

1. `DATABASE_URL` environment variable (recommended for remote DB)
2. `ConnectionStrings:DefaultConnection` in `appsettings.Development.json` / `appsettings.json`

Set the env var to point at any host:

```powershell
# Windows PowerShell
$env:DATABASE_URL = "Host=db.example.com;Port=5432;Database=workkeeper;Username=app;Password=secret"
```

```bash
# bash
export DATABASE_URL="Host=db.example.com;Port=5432;Database=workkeeper;Username=app;Password=secret"
```

Frontend reads `VITE_API_BASE_URL` from `frontend/.env` (defaults to `http://localhost:5000/api`).

## Run

```bash
# Backend
cd backend/src/WorkKeeper.Api
dotnet run

# Frontend (in another shell)
cd frontend
npm install
npm run dev
```

- API: http://localhost:5000  (Swagger at `/swagger`)
- Web: http://localhost:5173

## Seeded credentials

- Admin: `admin@example.com` / `Admin@123`
- Employees: `<firstname>.<lastname>@example.com` / `Password@123`
