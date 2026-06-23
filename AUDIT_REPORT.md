# WorkKeeper — Production Audit & Remediation Report

**Date:** 2026-06-06
**Scope:** Full-stack audit of WorkKeeper (ASP.NET Core 8 Clean Architecture backend + React 18/TS frontend + PostgreSQL).
**Status of this pass:** The two headline bugs (Forgot Password, Manager cannot see leave requests) are **fixed end-to-end with compiling code and a DB migration**, plus security hardening, dummy-data removal from the seeder, and the employee→manager assignment gap that blocked the leave fix. The remaining audit areas are documented with concrete, file-level findings and a prioritized backlog.

> Backend builds clean: `dotnet build` → **0 errors**. A new EF migration `AddPasswordResetTokens` is included. Frontend changes typecheck clean (pre-existing `noUnusedLocals` warnings in unrelated files remain — see §9).

---

## 1. Authentication & Forgot Password

### Root cause
**Forgot Password did not exist anywhere.** `AuthController` exposed only `login`, `logout`, `refresh`, `me`. `IAuthService`/`AuthService` had no reset capability, there was no token table, and the frontend had no UI. Additionally:
- **Hardcoded JWT signing secret** committed in `appsettings.json` *and* `appsettings.Development.json`.
- **Hardcoded DB password** (`Password=123`) in both config files.
- **Hardcoded seed credentials** (`admin@example.com / Admin@123`, `*.@example.com / Password@123`) in the seeder and shown on the login screen.

### What was implemented
| Layer | File | Change |
|---|---|---|
| Entity | `Core/Entities/PasswordResetToken.cs` | New single-use token; stores **SHA-256 hash** of the token, not the raw value. |
| EF config | `Infrastructure/Data/Configurations/PasswordResetTokenConfiguration.cs` | `password_reset_tokens` table, FK→employees (cascade), indexes on `token_hash`, `employee_id`. |
| Migration | `Infrastructure/Migrations/...AddPasswordResetTokens.cs` (+ snapshot) | Additive `CREATE TABLE` — safe against the existing populated DB. |
| Repo | `IPasswordResetTokenRepository` + impl in `AllRepositories.cs` | `GetActiveByHashAsync`, `InvalidateAllForEmployeeAsync`. Wired into `IUnitOfWork`/`UnitOfWork`. |
| Email | `Core/.../IEmailSender.cs`, `Infrastructure/Email/SmtpEmailSender.cs` | SMTP sender; logs the message when SMTP is unconfigured (dev-safe). |
| Service | `Application/Services/AuthService.cs` | `RequestPasswordResetAsync`, `ResetPasswordAsync`, `ChangePasswordAsync`. |
| API | `AuthController.cs` | `POST /api/auth/forgot-password`, `/reset-password`, `/change-password`. |
| Frontend | `pages/ForgotPassword.tsx`, `pages/ResetPassword.tsx`, routes in `App.tsx`, link in `Login.tsx`, methods in `services/authService.ts` | Full UI flow. |

### Security properties of the implementation
- **Resets are scoped to the requester's own organization email** — the token is bound to one `EmployeeId`; you can only reset the account the email belongs to.
- **No account enumeration** — `forgot-password` always returns the same 200 response and message whether or not the email exists.
- **Token is random 32 bytes (URL-safe), single-use, 60-min expiry**, and only its hash is persisted.
- On successful reset/change, **all refresh tokens for that user are revoked** (kills existing sessions).
- **Password policy** enforced server- and client-side (≥8 chars, ≥1 letter + 1 digit).
- Passwords are hashed with **BCrypt** (already the case for login; reused here).
- **Hardcoded secrets removed**: production `appsettings.json` now has empty `JwtSettings:Secret` and connection string; the app reads `JWT_SECRET` / `DATABASE_URL` from the environment and **fails fast** if the secret is missing or <32 chars (`Program.cs`, `TokenService.cs`).

### To go live
Set `JWT_SECRET`, `DATABASE_URL`, `Seed:AdminPassword` (or `SEED_ADMIN_PASSWORD`), and `Email:Smtp:*` env vars. Without SMTP, reset links are written to the log so the flow is still testable.

---

## 2. Leave Management — Manager cannot see reporting employees' requests

### Root cause (confirmed end-to-end)
The employee→manager data mapping was fine (`ReportingManagerId` is set), but **authorization/visibility was Admin-only**:

1. `LeaveController.GetRequests` forced every non-Admin to `targetEmployeeId = currentUserId`, so a manager only ever saw **their own** requests. The frontend manager view (`pages/LeaveApprovals.tsx` → `leaveStore.loadLeaves()` → `GET /leave/requests`) therefore received an empty team list.
2. `approve`, `reject`, and `pending-approvals` were all `[Authorize(Roles = "Admin")]` — a manager (role `Employee`) got 403.
3. Compounding gap: `EmployeeService.CreateAsync` **ignored `ReportingManagerId`**, and `UpdateEmployeeRequest` had no manager field — so in production the relationship could never be set through the API.

### Fix (relationship-based — works for existing data, no risky role migration)
| File | Change |
|---|---|
| `AllRepositories.cs` (`LeaveRequestRepository`) | New `GetVisibleToUserAsync(userId)` (own + reports via `ReportingManagerId`/`LineManagerId`) and `GetPendingForManagerByIdAsync(managerId)`. |
| `ILeaveService` / `LeaveService` | `GetRequestsAsync` now takes `(currentUserId, isAdmin, …)`: admins see all; everyone else sees own + direct reports. `ApproveRequestAsync`/`RejectRequestAsync` take `isAdmin` and enforce **"admin OR the employee's reporting/line manager; never your own request; only Pending"**. `GetPendingApprovalsAsync` is manager-scoped. |
| `LeaveController` | Removed `[Authorize(Roles="Admin")]` from approve/reject/pending-approvals; passes `IsAdmin()` + current user id. |
| `LeaveService.CreateRequestAsync` | Sends an in-app **notification to the reporting manager** when a request is filed. |
| Approve/Reject | Notify the employee of the decision. |
| `EmployeeService` + DTO | `CreateAsync` now sets `ReportingManagerId`/`ShiftId`; `UpdateEmployeeRequest` gained `ReportingManagerId`, `Role`, and `UpdateAsync` applies them (+ group/office/team). |

**Result:** A reporting manager now sees and can act on their team's leave requests; the employee still sees their own; admins still see everything. Approvals are properly authorized at the service layer (not just by route role).

---

## 3. Dummy / Test Data Removed

| Item | Location | Action |
|---|---|---|
| 35 mock employees (`Amit Shah`…`Ravi Solanki`) + name-based manager map | `Infrastructure/Data/DataSeeder.cs` | **Deleted.** Seeder now bootstraps a **single admin from config/env**; generates+logs a random password if none set. |
| Mock leave balances for those employees | same | Removed (only the admin gets bootstrap balances). |
| Hardcoded admin/employee demo credentials | `DataSeeder.cs`, `pages/Login.tsx` | Removed from seeder; **"Demo Accounts" panel deleted** from Login. |
| Auth mock mode (`mockEmployees.json`, in-memory `MOCK_USERS`, password-less login) | `services/authService.ts` | **Removed** — auth always calls the real API. |

**Kept intentionally** (reference/config data the app needs to function, not "dummy"): shift definitions, the 7 leave-type configurations, and the holiday calendar. These are seeded once and skipped if already present.

### Still-present frontend mock code (documented, not yet deleted — see §9 backlog)
These are **not used by the primary screens** now that `VITE_API_MODE=real`, but should be deleted for cleanliness; deleting requires untangling imports so it's listed as a follow-up:
`src/data/mockEmployees.json`, `mockAttendance.json`, `mockLeaves.json`, `mockProfile.json`; mock implementations in `services/leaveService.ts` (fully in-memory, superseded by `store/leaveStore.ts`), `services/attendanceService.ts`, `services/admin/adminDashboardService.ts`, `services/admin/leaveApprovalService.ts`.

---

## 4. API Integration Report (page → API → controller → service → repo → table)

Legend: ✅ wired to API+Postgres · ⚠️ works but uses a parallel mock/legacy service that should be retired · ❌ no real API.

| Page | API (method path) | Controller | Service | Repository | Table(s) | Status |
|---|---|---|---|---|---|---|
| Login | `POST /auth/login` | AuthController | AuthService/TokenService | EmployeeRepository, RefreshTokenRepository | employees, refresh_tokens | ✅ |
| Forgot/Reset Password | `POST /auth/forgot-password`,`/reset-password` | AuthController | AuthService | PasswordResetTokenRepository | password_reset_tokens | ✅ (new) |
| Dashboard (employee) | `GET /leave/requests`, `/attendance/*` | Leave/AttendanceController | Leave/AttendanceService | Leave/Attendance repos | leave_requests, attendance_* | ✅ |
| Admin Dashboard | `GET /employees`, `/attendance/*`, `/leave/requests` | Employees/Attendance/Leave | respective | respective | employees, attendance_*, leave_requests | ⚠️ `adminDashboardService.ts` still references mock JSON for some stats |
| Employee Management | `GET/POST/PUT/DELETE /employees` | EmployeesController | EmployeeService | EmployeeRepository | employees | ✅ (manager assignment now wired) |
| Attendance | `GET/POST/PUT/DELETE /attendance*` | AttendanceController | AttendanceService | Attendance repos | attendance_entries, attendance_daily | ✅ |
| Leave (apply/list/withdraw) | `/leave/requests*` | LeaveController | LeaveService | Leave repos | leave_requests, leave_request_copied_to | ✅ |
| Leave Approvals (manager) | `GET /leave/requests`, `POST .../approve|reject` | LeaveController | LeaveService | Leave repos | leave_requests | ✅ (fixed this pass) |
| Leave Approvals (admin) | `GET /leave/requests`, `/employees` | Leave/Employees | … | … | leave_requests | ✅ |
| Holidays / Config | `GET/POST/PUT/DELETE /holidays`, `/shifts` | Holidays/ShiftsController | Holiday/ShiftService | repos | holidays, shifts | ✅ |
| Notifications | `/notifications*` | NotificationsController | NotificationService | Notification repos | notifications, notification_preferences | ✅ |
| Reports (admin) | `GET /reports/*` | ReportsController | Attendance/LeaveService | repos | attendance_*, leave_* | ✅ |
| Reports (employee page) | — | — | — | — | — | ⚠️ uses local/mock data only |
| Audit Logs | `GET /audit-logs` | AuditLogsController | AuditService | AuditLogRepository | audit_logs | ✅ |
| Profile | `GET/PUT /employees/{id}/profile` | EmployeesController | EmployeeService | EmployeeRepository | employees | ✅ (note: education/skills/documents in DTO are not persisted — see §9) |

---

## 5. Database Review

- **Schema is clean and conventional.** snake_case tables/columns, `gen_random_uuid()` PKs, enums stored **as strings** (`HasConversion<string>()`) — which is why adding new enum values is safe.
- **FKs/indexes are appropriate.** Self-referencing `reporting_manager_id`/`line_manager_id` (RESTRICT), indexed; `employees(email)` and `employee_id` unique; sensible secondary indexes on department/team/status. RefreshToken/Notification/Audit FKs correct.
- **New table** `password_reset_tokens` added via additive migration (no destructive change to existing data).
- **Recommendations (backlog):**
  - Consider a unique index on `leave_balances(employee_id, leave_type, year)` to prevent duplicates.
  - Consider an index on `leave_requests(employee_id, status)` and `attendance_daily(employee_id, date)` (already partially covered) for the manager/report queries.
  - Standalone SQL file `backend/database/workkeeper_database.sql` should be regenerated from migrations to stay authoritative (EF migrations are the source of truth at runtime).

---

## 6. Architecture Review

- **Clean Architecture is well applied**: Core (entities/enums/interfaces) → Application (services) → Infrastructure (EF/repos) → Api (controllers). Repository + UnitOfWork + Result pattern are consistent.
- **Strengths:** central `ExceptionMiddleware`, Serilog, AutoMapper present, DTO separation, JWT + refresh tokens.
- **Issues / backlog:**
  - `AllServices.cs` (≈940 lines) and `AllRepositories.cs` bundle many classes per file — split per type for maintainability.
  - In-memory filtering/paging: several services call `GetAll…()` then `.AsQueryable()` in memory (LINQ-to-Objects). Push filters/paging into EF (`IQueryable`) — see §8.
  - `GetManagersAsync` infers managers from designation text ("Manager"/"Lead") — brittle; prefer the reporting relationship.
  - AutoMapper is registered but most mapping is hand-written — either use it or drop the dependency.

---

## 7. Security Audit (findings & status)

| # | Finding | Severity | Status |
|---|---|---|---|
| S1 | Hardcoded JWT secret in committed config | Critical | **Fixed** — env-only, fail-fast, ≥32 chars enforced |
| S2 | Hardcoded DB password in config | High | **Fixed** — empty in prod config; use `DATABASE_URL` |
| S3 | No password reset → operational lockout | High | **Fixed** — full secure flow added |
| S4 | Hardcoded seed/demo credentials | High | **Fixed** — admin from env; demo panel removed |
| S5 | Leave approve/reject only gated by route role, no ownership check | Medium | **Fixed** — service authorizes manager/admin |
| S6 | Frontend mock mode bypassed password validation | Medium | **Fixed** — auth mock removed; `VITE_API_MODE=real` |
| S7 | Account enumeration on reset | Medium | **Avoided by design** in new flow |
| S8 | No input validation/rate-limiting on auth endpoints | Medium | **Backlog** — add FluentValidation + rate limiter |
| S9 | CORS uses `AllowAnyHeader/Method` with credentials | Low | **Backlog** — tighten for prod origins |
| S10 | No password complexity/lockout on login attempts | Low | **Backlog** |

SQL injection: low risk (EF parameterizes). XSS: React escapes by default; reset email HTML-encodes user fields. CSRF: token auth via `Authorization` header (not cookies) mitigates classic CSRF.

---

## 8. Performance Audit

- **In-memory paging/filtering** in `LeaveService.GetRequestsAsync`, `EmployeeService.GetAllAsync`, `AttendanceService.GetAllAsync`, `AuditService.GetLogsAsync` (loads up to 1000 then filters). **Recommendation:** filter/paginate in EF `IQueryable` before materializing.
- **N+1 patterns** in `AttendanceService.GetReportAsync`/`GetWorkHoursReportAsync` and `leaveService.getAllLeaveBalances` (frontend) — per-employee queries in a loop. Batch with a single grouped query.
- **Frontend** loads `pageSize: 500` leaves then filters client-side — acceptable now, but move team filtering server-side (the new `GetVisibleToUserAsync` already scopes it).
- **Caching:** reference data (shifts, leave configs, holidays) is a good candidate for `IMemoryCache`.

---

## 9. Frontend Review

- **Forgot/Reset password** pages added and routed; Login cleaned of demo credentials and given a "Forgot password?" link.
- **Pre-existing lint debt** (`tsc --noEmit` reports `TS6133` unused locals) in `admin/AttendanceManagement.tsx`, `admin/ConfigManagement.tsx`, `admin/Reports.tsx`, `Attendance.tsx`, `Dashboard.tsx`, `Leave.tsx`. These predate this work and don't affect the Vite build; clean up as a follow-up.
- **Backlog:** retire the parallel mock services (§3), persist Profile education/skills/documents (currently DTO-only), and replace name-based `useTeamAccess`/`reportingManager` matching with id-based once the API returns `reportingManagerId`.

---

## 10. Deployment Checklist & Guide

### Required environment variables (production)
```
DATABASE_URL=Host=<host>;Port=5432;Database=workkeeper;Username=<user>;Password=<pwd>
JWT_SECRET=<random string >= 32 chars>
Seed__AdminEmail=admin@yourcompany.com
Seed__AdminPassword=<strong password>          # else a random one is generated & logged once
PasswordReset__FrontendBaseUrl=https://app.yourcompany.com
Email__Smtp__Host=<smtp host>                  # optional; without it reset links are logged
Email__Smtp__Port=587
Email__Smtp__Username=<...>
Email__Smtp__Password=<...>
Email__FromAddress=no-reply@yourcompany.com
```
Frontend `.env`: `VITE_API_MODE=real`, `VITE_API_BASE_URL=https://api.yourcompany.com/api`.

### Steps
1. Provision PostgreSQL; create empty `workkeeper` DB.
2. Set env vars above. **Do not** rely on `appsettings.json` for secrets (now intentionally empty).
3. `cd backend/src/WorkKeeper.Api && dotnet run` (or publish) — on first start EF applies migrations (incl. `AddPasswordResetTokens`) and seeds reference data + the admin bootstrap account.
4. Sign in as the bootstrap admin, change the password, create employees and assign **reporting managers** (now wired) and shifts.
5. `cd frontend && npm ci && npm run build` → serve `dist/` behind your web server; point it at the API origin (add it to `CorsSettings:AllowedOrigins`).
6. Verify: login → forgot/reset password → employee applies leave → manager sees & approves it → notifications delivered.

### Production readiness
**Go-live blockers resolved:** secrets externalized, password reset works, manager leave flow works, dummy users removed. **Recommended before scale:** server-side paging (§8), input validation + rate limiting on auth (§8/S8), retire residual frontend mocks (§3/§9), tighten CORS (S9).

---

## Files changed in this pass
**Backend:** `appsettings.json`, `appsettings.Development.json`, `Program.cs`, `TokenService.cs`, `AuthService.cs`, `IAuthService.cs`, `AuthController.cs`, `PasswordResetToken.cs` (new), `PasswordResetTokenConfiguration.cs` (new), `IPasswordResetTokenRepository.cs` (new), `IEmailSender.cs` (new), `SmtpEmailSender.cs` (new), `AllRepositories.cs`, `UnitOfWork.cs`, `IUnitOfWork.cs`, `ILeaveRepository.cs`, `ILeaveService.cs`, `AllServices.cs`, `LeaveController.cs`, `IEmployeeService.cs`, `WorkKeeperDbContext.cs`, `ServiceCollectionExtensions.cs`, `DataSeeder.cs`, migration + snapshot, `WorkKeeper.Application.csproj`.
**Frontend:** `services/authService.ts`, `pages/ForgotPassword.tsx` (new), `pages/ResetPassword.tsx` (new), `pages/Login.tsx`, `App.tsx`.
