import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { ThemeToggle } from "./ThemeToggle";

const navLinkClass = ({ isActive }) =>
  `whitespace-nowrap shrink-0 text-sm font-medium py-1 border-b-2 transition-colors duration-150 ${
    isActive
      ? "border-blue-700 dark:border-blue-500 text-slate-900 dark:text-white"
      : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700"
  }`;

export function Navbar() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to={isAdmin ? "/admin/overview" : "/events"}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm"
        >
          <span className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-blue-600/20 border border-slate-800 dark:border-blue-500/40 inline-flex items-center justify-center shrink-0">
            <svg
              width="15"
              height="15"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="text-blue-400"
            >
              <path
                d="M4 9C4 7.89543 4.89543 7 6 7H22C23.1046 7 24 7.89543 24 9V11.5C22.6193 11.5 21.5 12.6193 21.5 14C21.5 15.3807 22.6193 16.5 24 16.5V19C24 20.1046 23.1046 21 22 21H6C4.89543 21 4 20.1046 4 19V16.5C5.38071 16.5 6.5 15.3807 6.5 14C6.5 12.6193 5.38071 11.5 4 11.5V9Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M11 10.5V17.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="2 2.5"
              />
            </svg>
          </span>
          Eventra
        </Link>

        <nav
          aria-label="Primary"
          className="flex items-center gap-6 overflow-x-auto"
        >
          <NavLink to="/events" className={navLinkClass}>
            Events
          </NavLink>
          {isAdmin ? (
            <>
              <NavLink to="/admin/overview" className={navLinkClass}>
                Overview
              </NavLink>
              <NavLink to="/admin" end className={navLinkClass}>
                Admin
              </NavLink>
            </>
          ) : (
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 min-h-10 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
