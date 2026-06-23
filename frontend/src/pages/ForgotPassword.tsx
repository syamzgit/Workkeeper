import { FC, useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "@/services/authService";

const ForgotPassword: FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      await authService.requestPasswordReset(email);
      // Always show the same confirmation regardless of whether the email exists.
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Forgot your password?
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter your organization email and we'll send you a link to reset your password.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 px-4 py-4">
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              If an account exists for <strong>{email}</strong>, a password reset link has
              been sent. Please check your inbox (and spam folder). The link expires in 60 minutes.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              ← Back to sign in
            </Link>
          </div>
        ) : (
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
              {loading ? "Sending..." : "Send reset link"}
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

export default ForgotPassword;
