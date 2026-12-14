import { Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Navbar } from "./Navbar";

export function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8"
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
