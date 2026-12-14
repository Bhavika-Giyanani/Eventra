import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const SPLASH_SEEN_KEY = "eventra_splash_seen";

function shouldShowSplash() {
  if (import.meta.env?.MODE === "test") return false;
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return false;
  }
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) !== "1";
  } catch {
    return false;
  }
}

/**
 * Brief architectural brand splash shown once per browser session on first load.
 * Automatically skipped in automated tests and for users who prefer reduced motion.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(() => shouldShowSplash());

  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
      } catch {
        // Ignore storage errors in restricted contexts.
      }
      setVisible(false);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [visible]);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eventra-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col items-center justify-center px-6"
          aria-label="Eventra welcome screen"
        >
          <div className="flex flex-col items-center text-center max-w-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="w-14 h-14 rounded-xl bg-blue-700/20 border border-blue-500/30 flex items-center justify-center mb-6"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="text-blue-400"
              >
                <path
                  d="M4 9C4 7.89543 4.89543 7 6 7H22C23.1046 7 24 7.89543 24 9V11.5C22.6193 11.5 21.5 12.6193 21.5 14C21.5 15.3807 22.6193 16.5 24 16.5V19C24 20.1046 23.1046 21 22 21H6C4.89543 21 4 20.1046 4 19V16.5C5.38071 16.5 6.5 15.3807 6.5 14C6.5 12.6193 5.38071 11.5 4 11.5V9Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 10.5V17.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeDasharray="2 2.5"
                />
              </svg>
            </motion.div>

            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              Eventra
            </motion.span>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 text-sm text-slate-400"
            >
              Live events and instant seat reservations
            </motion.p>

            <div className="mt-7 w-40 h-0.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "left center" }}
                className="h-full bg-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={dismiss}
              className="mt-8 text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
