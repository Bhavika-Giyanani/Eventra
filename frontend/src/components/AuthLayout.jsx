import { motion } from "motion/react";

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
      <aside className="hidden lg:flex lg:col-span-5 bg-slate-900 text-slate-100 p-12 flex-col justify-between">
        <div>
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Eventra
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6 max-w-md"
        >
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white leading-tight">
            Reserve seats for upcoming concerts, conferences, sports, and theatre.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Browse verified schedules, check real-time seat availability, and manage
            your confirmed bookings from one place.
          </p>
        </motion.div>

        <div className="pt-6 border-t border-slate-800 flex items-center gap-3 text-xs text-slate-400">
          <span>Concerts</span>
          <span aria-hidden="true">·</span>
          <span>Conferences</span>
          <span aria-hidden="true">·</span>
          <span>Sports</span>
          <span aria-hidden="true">·</span>
          <span>Theatre</span>
        </div>
      </aside>

      <main className="lg:col-span-7 min-h-screen flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              Eventra
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="mb-6">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
            </div>
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
