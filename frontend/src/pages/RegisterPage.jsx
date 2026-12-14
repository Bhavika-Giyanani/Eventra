import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/authContext";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const INPUT_CLASS =
  "w-full min-h-11 rounded-lg border border-cream-300 dark:border-obsidian-700 bg-white dark:bg-obsidian-800 px-3.5 py-2.5 text-sm text-[#191816] dark:text-[#f3f4f6] placeholder:text-[#857e75] dark:placeholder:text-neutral-500 focus:border-amber-brand dark:focus:border-electric-lime focus:outline-none focus:ring-2 focus:ring-amber-brand/20 dark:focus:ring-electric-lime/20 transition-colors";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Name is required");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Enter a valid email address");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      navigate("/login", {
        replace: true,
        state: {
          registeredEmail: trimmedEmail,
          notice: "Account created. Sign in to continue.",
        },
      });
    } catch (err) {
      setError(err.message || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Register to discover upcoming events and book tickets."
    >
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
            htmlFor="register-name"
            className="block text-sm font-medium text-[#57534e] dark:text-neutral-300 mb-1.5"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alice Sharma"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-[#57534e] dark:text-neutral-300 mb-1.5"
          >
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alice@example.com"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="register-password"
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
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className={INPUT_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#57534e] dark:text-neutral-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-amber-brand-hover hover:text-amber-ink dark:text-electric-lime dark:hover:text-electric-lime-hover underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
