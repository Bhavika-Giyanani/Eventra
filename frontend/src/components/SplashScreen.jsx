import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "./BrandLogo";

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
          className="fixed inset-0 z-50 bg-ink-950 text-[#F1F1F2] flex flex-col items-center justify-center px-6"
          aria-label="Eventra welcome screen"
        >
          <div className="flex flex-col items-center text-center max-w-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6"
            >
              <BrandMark size="lg" />
            </motion.div>

            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-brand text-4xl sm:text-5xl font-bold tracking-[-0.02em]"
            >
              <span className="text-[#F1F1F2]">Event</span>
              <span className="text-lime-300">ra</span>
            </motion.span>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-2.5 text-sm text-brand-400/90"
            >
              Live events and instant seat reservations
            </motion.p>

            <div className="mt-7 w-40 h-0.5 bg-ink-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "left center" }}
                className="h-full bg-lime-300"
              />
            </div>

            <button
              type="button"
              onClick={dismiss}
              className="mt-8 text-xs text-slate-400 hover:text-lime-300 transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
