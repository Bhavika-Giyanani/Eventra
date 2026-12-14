import { motion } from "motion/react";
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/format";

const CATEGORY_ACCENTS = {
  concert: "bg-indigo-600 dark:bg-indigo-500",
  conference: "bg-blue-700 dark:bg-blue-500",
  sports: "bg-emerald-600 dark:bg-emerald-500",
  theatre: "bg-amber-600 dark:bg-amber-500",
  other: "bg-slate-500 dark:bg-slate-400",
};

const monthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });
const dayFormatter = new Intl.DateTimeFormat("en-IN", { day: "2-digit" });

function getDateBadge(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return {
    month: monthFormatter.format(date).toUpperCase(),
    day: dayFormatter.format(date),
  };
}

export function EventCard({ event, onBook, index = 0 }) {
  const started = isEventStarted(event);
  const soldOut = event.seats <= 0;
  const unavailable = started || soldOut;
  const lowSeats = !soldOut && event.seats <= 15;
  const dateBadge = getDateBadge(event.dateTime);
  const accentBar =
    CATEGORY_ACCENTS[event.category] || "bg-slate-500 dark:bg-slate-400";

  const buttonLabel = started
    ? "Event started"
    : soldOut
      ? "Sold out"
      : "Book tickets";

  const seatsText = soldOut
    ? "Sold out"
    : lowSeats
      ? `Only ${event.seats} left`
      : `${event.seats} seats available`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={!unavailable ? { y: -2 } : undefined}
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.04, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between transition-[border-color,box-shadow] duration-200 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-black/30"
    >
      <div className={`h-1 w-full ${accentBar}`} aria-hidden="true" />

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                  {event.code}
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-300 dark:text-slate-600"
                >
                  ·
                </span>
                <span>{CATEGORY_LABELS[event.category] || event.category}</span>
              </div>

              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {event.name}
              </h2>
            </div>

            {dateBadge && (
              <div
                aria-hidden="true"
                className="shrink-0 min-w-12 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 text-center"
              >
                <span className="block text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 leading-none">
                  {dateBadge.month}
                </span>
                <span className="mt-1 block font-mono text-base font-bold text-slate-900 dark:text-slate-100 leading-none tabular-nums">
                  {dateBadge.day}
                </span>
              </div>
            )}
          </div>

          <dl className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                Venue
              </dt>
              <dd className="text-right text-slate-800 dark:text-slate-200 font-medium truncate">
                {event.venue}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                Date
              </dt>
              <dd className="text-right text-slate-800 dark:text-slate-200 tabular-nums">
                {formatDateTime(event.dateTime)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                Availability
              </dt>
              <dd
                className={`text-right font-medium tabular-nums ${
                  soldOut
                    ? "text-red-700 dark:text-red-400"
                    : lowSeats
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {seatsText}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Per ticket
            </span>
            <span className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {formatCurrency(event.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={unavailable}
            onClick={() => onBook(event)}
            className="min-h-10 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer bg-blue-700 dark:bg-blue-600 text-white hover:bg-blue-800 dark:hover:bg-blue-500 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-500"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
