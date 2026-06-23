import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ToastProvider } from "./components/providers/ToastProvider";

// Employee Dashboard — eagerly loaded (landing page)
import Dashboard from "./pages/Dashboard";

// Employee Pages — lazy loaded for better code splitting
const Attendance = lazy(() => import("./pages/Attendance"));
const Leave = lazy(() => import("./pages/Leave"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Profile = lazy(() => import("./pages/Profile"));
const Reports = lazy(() => import("./pages/Reports"));

// Team Pages (lazy loaded — only employees with reportees)
const Team = lazy(() => import("./pages/Team"));
const EmployeeLeaveApprovals = lazy(() => import("./pages/LeaveApprovals"));

// Admin Pages (lazy loaded — only admins need these)
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AttendanceManagement = lazy(() => import("./pages/admin/AttendanceManagement"));
const LeaveApprovals = lazy(() => import("./pages/admin/LeaveApprovals"));
const EmployeeManagement = lazy(() => import("./pages/admin/EmployeeManagement"));
const AuditLogs = lazy(() => import("./pages/admin/AuditLogs"));
const AdminReports = lazy(() => import("./pages/admin/Reports"));
const ConfigManagement = lazy(() => import("./pages/admin/ConfigManagement"));

// Lazy loading fallback
const LazyFallback = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full" />
  </div>
);

// Error Boundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
          <div className="max-w-md text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-sm text-gray-500 mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = "/login";
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
            >
              Go to Login
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* All protected routes — role checked inside each page / sidebar */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* ── Employee Routes ── */}
              <Route path="/" element={<Dashboard />} />
              <Route path="attendance" element={<Suspense fallback={<LazyFallback />}><Attendance /></Suspense>} />
              <Route path="leave" element={<Suspense fallback={<LazyFallback />}><Leave /></Suspense>} />
              <Route path="notifications" element={<Suspense fallback={<LazyFallback />}><Notifications /></Suspense>} />
              <Route path="profile" element={<Suspense fallback={<LazyFallback />}><Profile /></Suspense>} />
              <Route path="reports" element={<Suspense fallback={<LazyFallback />}><Reports /></Suspense>} />

              {/* ── Team Routes (lazy loaded, for employees with reportees) ── */}
              <Route path="team" element={<Suspense fallback={<LazyFallback />}><Team /></Suspense>} />
              <Route path="leave-approvals" element={<Suspense fallback={<LazyFallback />}><EmployeeLeaveApprovals /></Suspense>} />

              {/* ── Admin Routes (lazy loaded, admin-only) ── */}
              <Route path="admin/dashboard" element={<Suspense fallback={<LazyFallback />}><AdminDashboard /></Suspense>} />
              <Route path="admin/attendance-management" element={<Suspense fallback={<LazyFallback />}><AttendanceManagement /></Suspense>} />
              <Route path="admin/leave-approvals" element={<Suspense fallback={<LazyFallback />}><LeaveApprovals /></Suspense>} />
              <Route path="admin/employee-management" element={<Suspense fallback={<LazyFallback />}><EmployeeManagement /></Suspense>} />
              <Route path="admin/audit-logs" element={<Suspense fallback={<LazyFallback />}><AuditLogs /></Suspense>} />
              <Route path="admin/reports" element={<Suspense fallback={<LazyFallback />}><AdminReports /></Suspense>} />
              <Route path="admin/config" element={<Suspense fallback={<LazyFallback />}><ConfigManagement /></Suspense>} />
            </Route>

            {/* 404 — show proper page instead of silent redirect */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
