import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { eventsApi } from "../api/client";
import { formatCurrency, formatDateTime } from "../utils/format";

function BookingDialogContent({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitting, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const count = Number(tickets);
    if (!Number.isInteger(count) || count < 1) {
      setError("Tickets must be a whole number of at least 1");
      return;
    }
    if (count > event.seats) {
      setError(`Only ${event.seats} seats are available`);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await eventsApi.book(event.id, count);
      onBooked(booking, event);
    } catch (err) {
      setError(err.message || "Unable to complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      key="booking-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-40 bg-ink-950/60 dark:bg-ink-950/80 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md overflow-hidden bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl shadow-2xl"
      >
        <div
          className="h-1 w-full bg-brand-700 dark:bg-lime-300"
          aria-hidden="true"
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-brand-700 dark:text-brand-400">
                {event.code}
              </p>
              <h2
                id="booking-modal-title"
                className="font-display text-xl font-semibold text-ink-950 dark:text-[#F1F1F2] mt-0.5"
              >
                {event.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close booking dialog"
              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-ink-950 dark:hover:text-[#F1F1F2] hover:bg-brand-50 dark:hover:bg-ink-800 transition-colors cursor-pointer"
            >
              ×
            </button>
          </div>

          <div className="mt-3 text-sm text-slate-600 dark:text-slate-300 space-y-1 pb-4 border-b border-dashed border-brand-700/15 dark:border-ink-800">
            <p>{event.venue}</p>
            <p className="tabular-nums">{formatDateTime(event.dateTime)}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {event.seats} seats currently available ·{" "}
              {formatCurrency(event.price)} per ticket
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="booking-tickets"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
              >
                Number of tickets
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={tickets <= 1 || submitting}
                  onClick={() => setTickets((t) => Math.max(1, Number(t) - 1))}
                  className="min-h-11 min-w-11 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 text-ink-950 dark:text-[#F1F1F2] font-medium hover:bg-brand-50 dark:hover:bg-ink-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  −
                </button>
                <input
                  id="booking-tickets"
                  name="tickets"
                  type="number"
                  min={1}
                  max={event.seats}
                  value={tickets}
                  onChange={(e) => setTickets(e.target.value)}
                  className="flex-1 min-h-11 text-center font-mono tabular-nums rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 px-3 py-2 text-sm text-ink-950 dark:text-[#F1F1F2] focus:border-brand-700 dark:focus:border-lime-300 focus:outline-none focus:ring-2 focus:ring-brand-700/20 dark:focus:ring-lime-300/20"
                />
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={Number(tickets) >= event.seats || submitting}
                  onClick={() =>
                    setTickets((t) => Math.min(event.seats, Number(t) + 1))
                  }
                  className="min-h-11 min-w-11 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 text-ink-950 dark:text-[#F1F1F2] font-medium hover:bg-brand-50 dark:hover:bg-ink-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-brand-50/75 dark:bg-ink-800/75 border border-brand-700/15 dark:border-ink-700">
              <span className="text-sm text-slate-700 dark:text-slate-300">
                Total payable
              </span>
              <span className="font-mono text-lg font-semibold text-brand-700 dark:text-lime-300 tabular-nums">
                {formatCurrency(
                  Math.max(0, Number(tickets) || 0) * Number(event.price || 0),
                )}
              </span>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="min-h-10 px-4 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-ink-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-10 px-5 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting ? "Booking..." : "Confirm booking"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function BookingModal({ event, onClose, onBooked }) {
  return (
    <AnimatePresence>
      {event && (
        <BookingDialogContent
          key={event.id}
          event={event}
          onClose={onClose}
          onBooked={onBooked}
        />
      )}
    </AnimatePresence>
  );
}
