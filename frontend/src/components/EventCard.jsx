import { motion } from "motion/react";
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/format";

export function EventCard({ event, onBook, index = 0 }) {
  const started = isEventStarted(event);
  const soldOut = event.seats <= 0;
  const unavailable = started || soldOut;
  const lowSeats = !soldOut && event.seats <= 15;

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
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.04, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-colors duration-150 hover:border-slate-300"
    >
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <span className="font-mono font-medium text-slate-700">
            {event.code}
          </span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_LABELS[event.category] || event.category}</span>
        </div>

        <h2 className="font-display text-lg font-semibold text-slate-900 leading-snug">
          {event.name}
        </h2>

        <dl className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-slate-500 shrink-0">Venue</dt>
            <dd className="text-right text-slate-800 font-medium truncate">
              {event.venue}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-slate-500 shrink-0">Date</dt>
            <dd className="text-right text-slate-800 tabular-nums">
              {formatDateTime(event.dateTime)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-slate-500 shrink-0">Availability</dt>
            <dd
              className={`text-right font-medium tabular-nums ${
                soldOut
                  ? "text-red-700"
                  : lowSeats
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {seatsText}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
        <div>
          <span className="block text-xs text-slate-500">Per ticket</span>
          <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatCurrency(event.price)}
          </span>
        </div>

        <button
          type="button"
          disabled={unavailable}
          onClick={() => onBook(event)}
          className="min-h-10 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer bg-blue-700 text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {buttonLabel}
        </button>
      </div>
    </motion.article>
  );
}
