import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/authContext";

const DEMO_ACCOUNTS = {
  admin: {
    label: "Demo Admin",
    email: "admin@example.com",
    password: "Password123@",
  },
  user: {
    label: "Demo User",
    email: "user@example.com",
    password: "Password123@",
  },
};

const INPUT_CLASS =
  "w-full min-h-11 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 px-3.5 py-2.5 text-sm text-ink-950 dark:text-[#F1F1F2] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-700 dark:focus:border-lime-300 focus:outline-none focus:ring-2 focus:ring-brand-700/20 dark:focus:ring-lime-300/20 transition-colors";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialEmail = location.state?.registeredEmail || "";
  const notice = location.state?.notice || "";
  const requestedRedirect = location.state?.from || "";

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (credentials) => {
    setError("");
    setSubmitting(true);
    try {
      const session = await login(credentials);
      const destination =
        requestedRedirect ||
        (session.user?.role === "ADMIN" ? "/admin/overview" : "/events");
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Email is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }

    await performLogin({ email: trimmedEmail, password });
  };

  const handleDemoLogin = async (account) => {
    setEmail(account.email);
    setPassword(account.password);
    await performLogin({ email: account.email, password: account.password });
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Enter your email and password to browse and book events."
    >
      {notice && !error && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-brand-700/20 dark:border-brand-400/30 bg-brand-50 dark:bg-brand-700/25 px-3.5 py-2.5 text-sm text-brand-800 dark:text-brand-50"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/50 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-xs font-medium text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-lime-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-lime-300 rounded-sm"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className={INPUT_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-lime-300"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-brand-700/12 dark:border-ink-800 space-y-3">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Quick sign-in for evaluators
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin(DEMO_ACCOUNTS.admin)}
            className="min-h-10 px-3.5 py-2 rounded-lg border border-brand-700/20 dark:border-ink-700 bg-brand-50/70 dark:bg-ink-800/80 text-xs font-medium text-brand-800 dark:text-[#F1F1F2] hover:bg-brand-50 dark:hover:bg-ink-800 hover:border-brand-700/40 dark:hover:border-brand-400/50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-lime-300"
          >
            Sign in as Admin
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin(DEMO_ACCOUNTS.user)}
            className="min-h-10 px-3.5 py-2 rounded-lg border border-brand-700/20 dark:border-ink-700 bg-brand-50/70 dark:bg-ink-800/80 text-xs font-medium text-brand-800 dark:text-[#F1F1F2] hover:bg-brand-50 dark:hover:bg-ink-800 hover:border-brand-700/40 dark:hover:border-brand-400/50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-lime-300"
          >
            Sign in as User
          </button>
        </div>
        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-relaxed">
          admin@example.com · user@example.com · Password123@
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New to Eventra?{" "}
        <Link
          to="/register"
          className="font-medium text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-lime-300 underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
