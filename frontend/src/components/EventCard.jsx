import { motion } from "motion/react";
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/format";

const CATEGORY_ACCENTS = {
  concert: "bg-amber-brand dark:bg-electric-lime",
  conference: "bg-sky-600 dark:bg-sky-400",
  sports: "bg-emerald-600 dark:bg-emerald-400",
  theatre: "bg-orange-500 dark:bg-amber-400",
  other: "bg-stone-400 dark:bg-neutral-500",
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
    CATEGORY_ACCENTS[event.category] || "bg-stone-400 dark:bg-neutral-500";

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
      className="group overflow-hidden bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl flex flex-col justify-between transition-[border-color,box-shadow,background-color] duration-200 hover:bg-[#fcfbfa] dark:hover:bg-[#1f242e]/80 hover:border-cream-300 dark:hover:border-obsidian-600 hover:shadow-md dark:hover:shadow-black/40"
    >
      <div className={`h-1 w-full ${accentBar}`} aria-hidden="true" />

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#857e75] dark:text-neutral-400 mb-2">
                <span className="font-mono font-medium text-amber-ink dark:text-electric-lime">
                  {event.code}
                </span>
                <span
                  aria-hidden="true"
                  className="text-cream-300 dark:text-obsidian-600"
                >
                  ·
                </span>
                <span>{CATEGORY_LABELS[event.category] || event.category}</span>
              </div>

              <h2 className="font-display text-lg font-bold text-[#191816] dark:text-[#f3f4f6] leading-snug">
                {event.name}
              </h2>
            </div>

            {dateBadge && (
              <div
                aria-hidden="true"
                className="shrink-0 min-w-12 rounded-lg border border-cream-200 dark:border-obsidian-700 bg-cream-100 dark:bg-obsidian-800 px-2.5 py-1.5 text-center"
              >
                <span className="block text-[10px] font-bold tracking-wider text-amber-ink dark:text-electric-lime leading-none">
                  {dateBadge.month}
                </span>
                <span className="mt-1 block font-mono text-base font-bold text-[#191816] dark:text-[#f3f4f6] leading-none tabular-nums">
                  {dateBadge.day}
                </span>
              </div>
            )}
          </div>

          <dl className="mt-5 space-y-2.5 text-sm text-[#57534e] dark:text-neutral-400">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#857e75] dark:text-neutral-400 shrink-0">
                Venue
              </dt>
              <dd className="text-right text-[#191816] dark:text-neutral-200 font-medium truncate">
                {event.venue}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#857e75] dark:text-neutral-400 shrink-0">
                Date
              </dt>
              <dd className="text-right text-[#191816] dark:text-neutral-200 tabular-nums">
                {formatDateTime(event.dateTime)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#857e75] dark:text-neutral-400 shrink-0">
                Availability
              </dt>
              <dd
                className={`text-right font-semibold tabular-nums ${
                  soldOut
                    ? "text-[#991b1b] dark:text-[#f87171]"
                    : lowSeats
                      ? "text-[#92400e] dark:text-[#fbbf24]"
                      : "text-[#065f46] dark:text-[#34d399]"
                }`}
              >
                {seatsText}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 pt-4 border-t border-dashed border-cream-200 dark:border-obsidian-700 flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-[#857e75] dark:text-neutral-400">
              Per ticket
            </span>
            <span className="font-mono text-lg font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
              {formatCurrency(event.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={unavailable}
            onClick={() => onBook(event)}
            className="min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black disabled:bg-cream-100 dark:disabled:bg-obsidian-800 disabled:text-[#857e75] dark:disabled:text-neutral-500 disabled:font-medium disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand dark:focus-visible:outline-electric-lime"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
