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
    <div className="min-h-screen bg-cream-50 dark:bg-obsidian-950 text-[#191816] dark:text-[#f3f4f6] lg:grid lg:grid-cols-12 transition-colors">
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-cream-100 dark:bg-obsidian-900 text-[#191816] dark:text-[#f3f4f6] p-12 flex-col justify-between border-r border-cream-200 dark:border-obsidian-700 transition-colors">
        <div
          aria-hidden="true"
          className="dark:hidden pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(217,119,6,0.14),transparent_48%),radial-gradient(circle_at_88%_86%,rgba(245,158,11,0.1),transparent_44%),linear-gradient(to_right,rgba(25,24,22,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(25,24,22,0.04)_1px,transparent_1px)] bg-[size:100%_100%,100%_100%,44px_44px,44px_44px]"
        />
        <div
          aria-hidden="true"
          className="hidden dark:block pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(204,255,0,0.16),transparent_48%),linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:100%_100%,44px_44px,44px_44px]"
        />

        <div className="relative z-10">
          <BrandLogo size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 space-y-8 max-w-md"
        >
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#191816] dark:text-white leading-tight">
              Reserve seats for upcoming concerts, conferences, sports, and
              theatre.
            </h2>
            <p className="text-sm text-[#57534e] dark:text-neutral-400 leading-relaxed">
              Browse verified schedules, check real-time availability, and
              manage confirmed bookings from one workspace.
            </p>
          </div>

          <ol className="space-y-4 pt-6 border-t border-cream-300/80 dark:border-obsidian-700">
            {HIGHLIGHTS.map((item) => (
              <li key={item.step} className="flex items-baseline gap-3.5">
                <span className="font-mono text-xs font-bold text-amber-brand-hover dark:text-electric-lime tabular-nums shrink-0">
                  {item.step}.
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#191816] dark:text-neutral-100">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#57534e] dark:text-neutral-400 mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="relative z-10 pt-6 border-t border-cream-300/80 dark:border-obsidian-700 flex items-center gap-3 text-xs font-medium text-[#57534e] dark:text-neutral-400">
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
            className="w-full max-w-md bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-2xl p-6 sm:p-8 shadow-sm shadow-cream-300/35 dark:shadow-none"
          >
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#191816] dark:text-[#f3f4f6]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-[#57534e] dark:text-neutral-400">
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
