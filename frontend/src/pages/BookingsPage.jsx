import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { bookingsApi } from "../api/client";
import {
  formatCurrency,
  formatDateTime,
  isBookingCancellable,
} from "../utils/format";

const STATUS_FILTERS = [
  { id: "ALL", label: "All bookings" },
  { id: "CONFIRMED", label: "Confirmed" },
  { id: "CANCELLED", label: "Cancelled" },
];

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await bookingsApi.listMine();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load your bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    bookingsApi
      .listMine()
      .then((data) => {
        if (active) setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load your bookings");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmCancel = async (booking) => {
    setError("");
    setNotice("");
    setCancellingId(booking.id);
    try {
      const updated = await bookingsApi.cancel(booking.id);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? { ...item, ...updated, status: "CANCELLED" }
            : item,
        ),
      );
      setConfirmingId(null);
      setNotice(
        `Cancelled booking for ${booking.eventName}. ${booking.tickets} ${
          booking.tickets === 1 ? "seat has" : "seats have"
        } been returned.`,
      );
    } catch (err) {
      setError(err.message || "Unable to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  const summary = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === "CONFIRMED");
    const activeTickets = confirmed.reduce((sum, b) => sum + b.tickets, 0);
    const totalSpent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      total: bookings.length,
      confirmed: confirmed.length,
      activeTickets,
      totalSpent,
    };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    if (statusFilter === "ALL") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-950 dark:text-[#F1F1F2]">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review confirmed reservations and cancel upcoming tickets before an
            event starts.
          </p>
        </div>
        <Link
          to="/events"
          className="min-h-10 inline-flex items-center justify-center px-4 py-2 rounded-lg border border-brand-700/25 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-900 text-sm font-medium text-brand-700 dark:text-[#F1F1F2] hover:bg-brand-50 dark:hover:bg-ink-800 transition-colors whitespace-nowrap shrink-0"
        >
          Browse events
        </Link>
      </div>

      {!loading && bookings.length > 0 && (
        <section
          aria-label="Booking summary"
          className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl shadow-xs grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-brand-700/12 dark:divide-ink-800"
        >
          <div className="p-5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Total bookings
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
              {summary.total}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Confirmed
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-brand-700 dark:text-lime-300 tabular-nums">
              {summary.confirmed}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Active tickets
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
              {summary.activeTickets}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Active spend
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
              {formatCurrency(summary.totalSpent)}
            </p>
          </div>
        </section>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-brand-700/20 dark:border-lime-300/30 bg-brand-50 dark:bg-brand-700/25 px-5 py-3.5 text-sm text-brand-900 dark:text-brand-50 flex items-center justify-between gap-4"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-medium text-brand-700 dark:text-lime-300 hover:text-brand-900 dark:hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-3.5 text-sm text-red-800 dark:text-red-300 flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadBookings}
            className="font-medium underline underline-offset-4 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div
          role="group"
          aria-label="Filter bookings by status"
          className="inline-flex items-center gap-1 p-1 bg-brand-100/70 dark:bg-ink-800 rounded-lg"
        >
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-9 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-brand-700 text-white dark:bg-lime-300 dark:text-ink-950 font-semibold shadow-xs"
                  : "text-brand-800 dark:text-slate-300 hover:text-ink-950 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div aria-label="Loading bookings" className="space-y-3">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-6 h-32 animate-pulse"
            >
              <div className="h-4 w-1/3 bg-brand-100 dark:bg-ink-800 rounded mb-3" />
              <div className="h-3 w-1/2 bg-brand-50 dark:bg-ink-800/60 rounded" />
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-ink-950 dark:text-[#F1F1F2]">
            No bookings yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Once you reserve tickets for an upcoming event, your booking
            confirmation and ticket details will appear here.
          </p>
          <Link
            to="/events"
            className="mt-5 min-h-10 inline-flex items-center justify-center px-5 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 text-sm font-semibold transition-colors"
          >
            Explore upcoming events
          </Link>
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-10 text-center text-sm text-slate-600 dark:text-slate-400">
          No {statusFilter.toLowerCase()} bookings found.
        </div>
      ) : (
        <div className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl shadow-xs divide-y divide-brand-700/12 dark:divide-ink-800 overflow-hidden">
          {visibleBookings.map((booking, index) => {
            const cancellable = isBookingCancellable(booking);
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;
            const isConfirmed = booking.status === "CONFIRMED";

            return (
              <motion.article
                key={booking.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.18,
                  delay: Math.min(index * 0.03, 0.15),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-brand-50/40 dark:hover:bg-ink-800/40 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        isConfirmed
                          ? "text-brand-700 dark:text-lime-300"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isConfirmed ? "Confirmed" : "Cancelled"}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-slate-300 dark:text-ink-700"
                    >
                      ·
                    </span>
                    <span className="font-mono text-slate-500 dark:text-brand-400 tabular-nums">
                      Booking #{booking.id}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-slate-300 dark:text-ink-700"
                    >
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      Booked {formatDateTime(booking.bookedAt)}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-semibold text-ink-950 dark:text-[#F1F1F2]">
                    {booking.eventName}
                  </h2>

                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {booking.venue} ·{" "}
                    <span className="tabular-nums">
                      {formatDateTime(booking.eventDateTime)}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-6 shrink-0 pt-4 lg:pt-0 lg:pl-6 border-t border-dashed lg:border-t-0 lg:border-l border-brand-700/15 dark:border-ink-800">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        Tickets
                      </span>
                      <span className="font-mono text-base font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
                        {booking.tickets}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        Total paid
                      </span>
                      <span className="font-mono text-base font-semibold text-ink-950 dark:text-[#F1F1F2] tabular-nums">
                        {formatCurrency(booking.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-36 flex justify-end">
                    {cancellable ? (
                      isConfirming ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isCancelling}
                            onClick={() => handleConfirmCancel(booking)}
                            className="min-h-10 px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {isCancelling ? "Cancelling..." : "Confirm cancel"}
                          </button>
                          <button
                            type="button"
                            disabled={isCancelling}
                            onClick={() => setConfirmingId(null)}
                            className="min-h-10 px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-ink-800 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingId(booking.id)}
                          className="min-h-10 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Cancel booking
                        </button>
                      )
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {isConfirmed ? "Event started" : "Seats returned"}
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
