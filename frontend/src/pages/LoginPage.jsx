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
  "w-full min-h-11 rounded-lg border border-cream-300 dark:border-obsidian-700 bg-white dark:bg-obsidian-800 px-3.5 py-2.5 text-sm text-[#191816] dark:text-[#f3f4f6] placeholder:text-[#857e75] dark:placeholder:text-neutral-500 focus:border-amber-brand dark:focus:border-electric-lime focus:outline-none focus:ring-2 focus:ring-amber-brand/20 dark:focus:ring-electric-lime/20 transition-colors";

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
          className="mb-5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-sm text-emerald-900 dark:text-emerald-300"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-[#57534e] dark:text-neutral-300 mb-1.5"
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
              className="block text-sm font-medium text-[#57534e] dark:text-neutral-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-xs font-semibold text-amber-brand-hover hover:text-amber-ink dark:text-electric-lime dark:hover:text-electric-lime-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime rounded-sm"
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
          className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-cream-200 dark:border-obsidian-700 space-y-3">
        <p className="text-xs font-medium text-[#857e75] dark:text-neutral-400">
          Quick sign-in for evaluators
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin(DEMO_ACCOUNTS.admin)}
            className="min-h-10 px-3.5 py-2 rounded-lg border border-cream-200 dark:border-obsidian-700 bg-cream-100/75 dark:bg-obsidian-800 text-xs font-semibold text-[#191816] dark:text-neutral-100 hover:bg-cream-100 dark:hover:bg-obsidian-700 hover:border-cream-300 dark:hover:border-obsidian-600 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
          >
            Sign in as Admin
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDemoLogin(DEMO_ACCOUNTS.user)}
            className="min-h-10 px-3.5 py-2 rounded-lg border border-cream-200 dark:border-obsidian-700 bg-cream-100/75 dark:bg-obsidian-800 text-xs font-semibold text-[#191816] dark:text-neutral-100 hover:bg-cream-100 dark:hover:bg-obsidian-700 hover:border-cream-300 dark:hover:border-obsidian-600 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
          >
            Sign in as User
          </button>
        </div>
        <p className="text-[11px] font-mono text-[#857e75] dark:text-neutral-400 leading-relaxed">
          admin@example.com · user@example.com · Password123@
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-[#57534e] dark:text-neutral-400">
        New to Eventra?{" "}
        <Link
          to="/register"
          className="font-semibold text-amber-brand-hover hover:text-amber-ink dark:text-electric-lime dark:hover:text-electric-lime-hover underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
