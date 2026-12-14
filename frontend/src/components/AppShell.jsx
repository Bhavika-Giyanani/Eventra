import { Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Navbar } from "./Navbar";

export function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-obsidian-950 text-[#191816] dark:text-[#f3f4f6] flex flex-col transition-colors">
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10"
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
