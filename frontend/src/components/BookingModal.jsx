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
      className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-slate-500">{event.code}</p>
            <h2
              id="booking-modal-title"
              className="font-display text-xl font-semibold text-slate-900 mt-0.5"
            >
              {event.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close booking dialog"
            className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="mt-3 text-sm text-slate-600 space-y-1 pb-4 border-b border-slate-100">
          <p>{event.venue}</p>
          <p className="tabular-nums">{formatDateTime(event.dateTime)}</p>
          <p className="text-xs text-slate-500 tabular-nums">
            {event.seats} seats currently available ·{" "}
            {formatCurrency(event.price)} per ticket
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="booking-tickets"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Number of tickets
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || submitting}
                onClick={() => setTickets((t) => Math.max(1, Number(t) - 1))}
                className="min-h-11 min-w-11 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                className="flex-1 min-h-11 text-center font-mono tabular-nums rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={Number(tickets) >= event.seats || submitting}
                onClick={() =>
                  setTickets((t) => Math.min(event.seats, Number(t) + 1))
                }
                className="min-h-11 min-w-11 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-sm text-slate-600">Total payable</span>
            <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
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
              className="min-h-10 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-10 px-5 py-2 rounded-lg bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          </div>
        </form>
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
