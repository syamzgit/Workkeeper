import { FC, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authService } from "@/services/authService";

const ResetPassword: FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const validate = (): string | null => {
    if (password.length < 8) return "Password must be at least 8 characters long.";
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))
      return "Password must contain at least one letter and one number.";
    if (password !== confirm) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      const message =
        (err as { message?: string })?.message ??
        "This reset link is invalid or has expired. Please request a new one.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-white dark:bg-dark-900">
        <div className="w-full max-w-md text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Invalid reset link
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            This password reset link is missing its token. Please request a new one.
          </p>
          <Link to="/forgot-password" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-white dark:bg-dark-900">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <span className="text-white text-xl font-bold">W</span>
          </div>
          <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            WorkKeeper
          </span>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Set a new password</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Choose a strong password you haven't used before.
          </p>
        </div>

        {done ? (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 px-4 py-4">
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              Your password has been reset. Redirecting you to sign in…
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-col">
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                className="px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white placeholder:text-gray-400 border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your new password"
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
              className="w-full px-5 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Resetting..." : "Reset password"}
            </button>

            <Link
              to="/login"
              className="block text-center text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              ← Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
