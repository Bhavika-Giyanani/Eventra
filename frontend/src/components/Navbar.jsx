import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../context/authContext";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

const desktopNavLinkClass = ({ isActive }) =>
  `whitespace-nowrap shrink-0 text-sm font-semibold py-1 border-b-2 transition-colors duration-150 ${
    isActive
      ? "border-amber-brand dark:border-electric-lime text-amber-brand dark:text-electric-lime"
      : "border-transparent text-[#57534e] dark:text-neutral-400 hover:text-[#191816] dark:hover:text-white hover:border-cream-300 dark:hover:border-obsidian-600"
  }`;

const mobileNavLinkClass = ({ isActive }) =>
  `flex items-center justify-between w-full min-h-11 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 ${
    isActive
      ? "bg-amber-soft/75 dark:bg-electric-lime/12 text-amber-ink dark:text-electric-lime"
      : "text-[#57534e] dark:text-neutral-300 hover:bg-cream-100 dark:hover:bg-obsidian-800 hover:text-[#191816] dark:hover:text-white"
  }`;

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = isAdmin
    ? [
        { to: "/events", label: "Events" },
        { to: "/admin/overview", label: "Overview" },
        { to: "/admin", label: "Admin", end: true },
      ]
    : [
        { to: "/events", label: "Events" },
        { to: "/bookings", label: "My Bookings" },
      ];

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 bg-cream-50/90 dark:bg-[#0f1116]/90 backdrop-blur-md border-b border-cream-200 dark:border-[#222733] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        <Link
          to={isAdmin ? "/admin/overview" : "/events"}
          onClick={closeMenu}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime rounded-lg"
        >
          <BrandLogo size="md" />
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={desktopNavLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ThemeToggle />

          <button
            type="button"
            onClick={handleLogout}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 min-h-10 text-sm font-semibold text-[#191816] dark:text-neutral-200 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-lg hover:bg-cream-100 dark:hover:bg-obsidian-800 hover:border-cream-300 dark:hover:border-obsidian-600 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
          >
            Sign out
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="md:hidden min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg border border-cream-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-[#191816] dark:text-neutral-200 hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
          >
            {mobileMenuOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            key="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-cream-200 dark:border-[#222733] bg-white dark:bg-obsidian-900 shadow-lg"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-4">
              <nav aria-label="Mobile navigation" className="space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={closeMenu}
                    className={mobileNavLinkClass}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="pt-3 border-t border-cream-200 dark:border-obsidian-700 space-y-3">
                {user?.email && (
                  <div className="px-1">
                    {user.name && (
                      <p className="text-sm font-semibold text-[#191816] dark:text-[#f3f4f6] truncate">
                        {user.name}
                      </p>
                    )}
                    <p className="text-xs text-[#857e75] dark:text-neutral-400 truncate">
                      {user.email}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-11 px-4 py-2.5 text-sm font-semibold text-[#191816] dark:text-neutral-100 bg-cream-100 dark:bg-obsidian-800 border border-cream-200 dark:border-obsidian-700 rounded-lg hover:bg-cream-200/70 dark:hover:bg-obsidian-700 transition-colors duration-150 cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
