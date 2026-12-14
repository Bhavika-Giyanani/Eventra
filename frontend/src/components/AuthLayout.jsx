import { motion } from "motion/react";
import { BrandLogo } from "./BrandLogo";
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
    <div className="min-h-screen bg-[#F6FBF8] dark:bg-ink-950 text-ink-950 dark:text-[#F1F1F2] lg:grid lg:grid-cols-12 transition-colors">
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-brand-700 dark:bg-ink-900 text-[#F1F1F2] p-12 flex-col justify-between border-r border-brand-800/40 dark:border-ink-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 bg-[radial-gradient(circle_at_18%_12%,rgba(93,198,214,0.35),transparent_48%),radial-gradient(circle_at_85%_88%,rgba(211,254,115,0.22),transparent_42%),linear-gradient(to_right,rgba(235,255,246,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(235,255,246,0.08)_1px,transparent_1px)] bg-[size:100%_100%,100%_100%,44px_44px,44px_44px]"
        />

        <div className="relative z-10">
          <BrandLogo size="md" variant="onDark" />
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
            <p className="text-sm text-brand-50/85 dark:text-slate-300 leading-relaxed">
              Browse verified schedules, check real-time availability, and
              manage confirmed bookings from one workspace.
            </p>
          </div>

          <ol className="space-y-4 pt-6 border-t border-white/15 dark:border-ink-800">
            {HIGHLIGHTS.map((item) => (
              <li key={item.step} className="flex items-baseline gap-3.5">
                <span className="font-mono text-xs text-lime-300 tabular-nums shrink-0">
                  {item.step}.
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="text-xs text-brand-50/75 dark:text-slate-400 mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="relative z-10 pt-6 border-t border-white/15 dark:border-ink-800 flex items-center gap-3 text-xs text-brand-400">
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
          <div className="lg:hidden">
            <BrandLogo size="md" />
          </div>
          <ThemeToggle />
        </div>

        <div className="flex-1 flex items-center justify-center py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-2xl p-6 sm:p-8 shadow-xs"
          >
            <div className="mb-6">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-950 dark:text-[#F1F1F2]">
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
