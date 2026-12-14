import { motion } from "motion/react";
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/format";

const CATEGORY_ACCENTS = {
  concert: "bg-brand-700 dark:bg-lime-300",
  conference: "bg-brand-400",
  sports: "bg-brand-500 dark:bg-lime-400",
  theatre: "bg-peach-300",
  other: "bg-slate-400 dark:bg-slate-500",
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
    CATEGORY_ACCENTS[event.category] || "bg-slate-400 dark:bg-slate-500";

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
      className="group overflow-hidden bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl flex flex-col justify-between transition-[border-color,box-shadow] duration-200 hover:border-brand-700/35 dark:hover:border-brand-400/40 hover:shadow-md dark:hover:shadow-black/40"
    >
      <div className={`h-1 w-full ${accentBar}`} aria-hidden="true" />

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span className="font-mono font-medium text-brand-700 dark:text-brand-400">
                  {event.code}
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-300 dark:text-ink-700"
                >
                  ·
                </span>
                <span>{CATEGORY_LABELS[event.category] || event.category}</span>
              </div>

              <h2 className="font-display text-lg font-semibold text-ink-950 dark:text-[#F1F1F2] leading-snug">
                {event.name}
              </h2>
            </div>

            {dateBadge && (
              <div
                aria-hidden="true"
                className="shrink-0 min-w-12 rounded-lg border border-brand-700/15 dark:border-ink-700 bg-brand-50/75 dark:bg-ink-800/80 px-2.5 py-1.5 text-center"
              >
                <span className="block text-[10px] font-semibold tracking-wider text-brand-700 dark:text-brand-400 leading-none">
                  {dateBadge.month}
                </span>
                <span className="mt-1 block font-mono text-base font-bold text-ink-950 dark:text-[#F1F1F2] leading-none tabular-nums">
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
              <dd className="text-right text-ink-950 dark:text-slate-200 font-medium truncate">
                {event.venue}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                Date
              </dt>
              <dd className="text-right text-ink-950 dark:text-slate-200 tabular-nums">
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
                      ? "text-amber-700 dark:text-peach-300"
                      : "text-brand-700 dark:text-lime-300"
                }`}
              >
                {seatsText}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 pt-4 border-t border-dashed border-brand-700/15 dark:border-ink-800 flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Per ticket
            </span>
            <span className="font-mono text-lg font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
              {formatCurrency(event.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={unavailable}
            onClick={() => onBook(event)}
            className="min-h-10 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 disabled:bg-slate-100 dark:disabled:bg-ink-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:font-medium disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-lime-300"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
