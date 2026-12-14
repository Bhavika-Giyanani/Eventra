import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "./BrandLogo";

function shouldShowSplash() {
  if (import.meta.env?.MODE === "test") return false;
  if (typeof window === "undefined") return false;
  return true;
}

/**
 * Theme-aware brand splash displayed on every page load/refresh.
 * Automatically skipped in automated unit tests so test suites stay fast.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(() => shouldShowSplash());
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return undefined;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(prev + 5, 100));
    }, 40);
    return () => window.clearInterval(interval);
  }, [visible]);

  useEffect(() => {
    if (!visible || progress < 100) return undefined;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [visible, progress]);

  const dismiss = () => setVisible(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eventra-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 select-none bg-[#faf8f4] text-[#191816] dark:bg-[#0a0c0f] dark:text-neutral-100"
          aria-label="Eventra welcome screen"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden pointer-events-none"
          >
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full blur-3xl opacity-20 bg-[#eab308] dark:bg-electric-lime" />
          </div>

          <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6"
            >
              <BrandMark size="xl" />
            </motion.div>

            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: 0.12,
                duration: 0.35,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#57534e] dark:text-neutral-400 mb-2">
                Live Event Ticketing
              </p>
              <h1 className="font-brand text-4xl sm:text-5xl font-extrabold tracking-[0.03em] uppercase [-webkit-text-stroke:0.6px_currentColor]">
                <span className="text-[#191816] dark:text-white">Event</span>
                <span className="text-amber-brand-hover dark:text-electric-lime dark:drop-shadow-[0_0_16px_rgba(204,255,0,0.3)]">
                  ra
                </span>
              </h1>
              <p className="mt-2.5 text-sm text-[#57534e] dark:text-neutral-400 mb-8">
                Discover upcoming schedules and reserve seats in real time.
              </p>
            </motion.div>

            <div className="w-full space-y-2.5">
              <div className="w-full h-2 rounded-full overflow-hidden p-0.5 border bg-[#ede8dc] border-[#e2dcce] dark:bg-[#15181f] dark:border-[#222733]">
                <div
                  className="h-full rounded-full transition-[width] duration-75 bg-gradient-to-r from-[#f59e0b] to-[#d97706] dark:from-[#ccff00] dark:to-[#b8e600]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs px-0.5">
                <span className="text-[#57534e] dark:text-neutral-400 font-medium">
                  Preparing workspace
                </span>
                <span className="font-mono font-semibold tabular-nums text-amber-brand dark:text-electric-lime">
                  {progress}%
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={dismiss}
              className="mt-8 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer bg-[#ede8dc] hover:bg-[#e4ddcf] border border-[#dad2c3] text-[#57534e] hover:text-[#191816] dark:bg-[#151921] dark:hover:bg-[#1e2330] dark:border-[#272e3c] dark:text-neutral-400 dark:hover:text-white"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
