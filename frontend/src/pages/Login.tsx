import { FC, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { Clock, Shield, Users } from "lucide-react";

const Login: FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { login, loading, error } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      await login(email, password);
      const user = useAuthStore.getState().user;

      // Redirect based on role
      if (user?.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch {
      // error displayed from store
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 -left-20 w-96 h-96 rounded-full bg-white/20" />
          <div className="absolute bottom-20 right-10 w-72 h-72 rounded-full bg-white/10" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-xl font-bold">W</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">WorkKeeper</span>
          </div>
          <div className="max-w-md">
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Streamline your workforce management
            </h1>
            <p className="text-primary-100 text-lg leading-relaxed">
              Track attendance, manage leaves, monitor performance, and keep your
              team organized — all in one place.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-xl p-3">
                <Clock className="w-4 h-4 text-primary-200 shrink-0" />
                <span className="text-xs font-medium">Attendance</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-xl p-3">
                <Users className="w-4 h-4 text-primary-200 shrink-0" />
                <span className="text-xs font-medium">Team Mgmt</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-xl p-3">
                <Shield className="w-4 h-4 text-primary-200 shrink-0" />
                <span className="text-xs font-medium">Secure</span>
              </div>
            </div>
          </div>
          <p className="text-primary-300 text-sm">AaNeel Technology Solutions</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-dark-900">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <span className="text-white text-xl font-bold">W</span>
            </div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              WorkKeeper
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Sign In
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Admin or Employee — login with your credentials
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-col">
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white placeholder:text-gray-400 border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white placeholder:text-gray-400 border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 px-4 py-3">
                <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-5 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
