import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const navLinkClass = ({ isActive }) =>
  `whitespace-nowrap shrink-0 text-sm font-medium pb-0.5 border-b-2 transition-colors duration-150 ${
    isActive
      ? "border-blue-700 text-slate-900"
      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
  }`;

export function Navbar() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to={isAdmin ? "/admin/overview" : "/events"}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded-sm"
        >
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

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 min-h-10 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
