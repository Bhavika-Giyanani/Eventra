import { motion } from "motion/react";
import { ThemeToggle } from "./ThemeToggle";

const HIGHLIGHTS = [
  {
    step: "01",
    title: "Real-time seat inventory",
    detail: "Live seat counts protected by transactional booking locks.",
  },
  {
    step: "02",
    title: "Multi-criteria event search",
    detail: "Filter by venue, category, date window, and ticket budget.",
  },
  {
    step: "03",
    title: "Flexible pre-event cancellations",
    detail:
      "Cancel confirmed tickets before start time with instant seat return.",
  },
];

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 lg:grid lg:grid-cols-12 transition-colors">
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-slate-950 text-slate-100 p-12 flex-col justify-between border-r border-slate-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_15%,rgba(37,99,235,0.35),transparent_50%),linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:100%_100%,44px_44px,44px_44px]"
        />

        <div className="relative z-10 inline-flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 inline-flex items-center justify-center">
            <svg
              width="17"
              height="17"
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
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Eventra
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 space-y-8 max-w-md"
        >
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white leading-tight">
              Reserve seats for upcoming concerts, conferences, sports, and
              theatre.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Browse verified schedules, check real-time availability, and
              manage confirmed bookings from one workspace.
            </p>
          </div>

          <ol className="space-y-4 pt-6 border-t border-slate-800/90">
            {HIGHLIGHTS.map((item) => (
              <li key={item.step} className="flex items-baseline gap-3.5">
                <span className="font-mono text-xs text-blue-400 tabular-nums shrink-0">
                  {item.step}.
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="relative z-10 pt-6 border-t border-slate-800/90 flex items-center gap-3 text-xs text-slate-400">
          <span>Concerts</span>
          <span aria-hidden="true">·</span>
          <span>Conferences</span>
          <span aria-hidden="true">·</span>
          <span>Sports</span>
          <span aria-hidden="true">·</span>
          <span>Theatre</span>
        </div>
      </aside>

      <main className="lg:col-span-7 min-h-screen flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-blue-600/20 border border-slate-800 dark:border-blue-500/40 inline-flex items-center justify-center">
              <svg
                width="14"
                height="14"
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
              </svg>
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Eventra
            </span>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex-1 flex items-center justify-center py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs"
          >
            <div className="mb-6">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {subtitle}
              </p>
            </div>
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
