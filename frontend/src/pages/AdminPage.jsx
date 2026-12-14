import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { eventsApi } from "../api/client";
import { EventFormModal } from "../components/EventFormModal";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
} from "../utils/format";

export function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [seatsTargetId, setSeatsTargetId] = useState(null);
  const [seatsInput, setSeatsInput] = useState("25");
  const [seatsSubmitting, setSeatsSubmitting] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load events");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setEditingEvent(null);
    setFormOpen(true);
  };

  const openEdit = (event) => {
    setEditingEvent(event);
    setFormOpen(true);
  };

  const handleSaved = (saved, wasEdit) => {
    setFormOpen(false);
    setEditingEvent(null);
    setEvents((prev) => {
      const next = wasEdit
        ? prev.map((e) => (e.id === saved.id ? saved : e))
        : [...prev, saved];
      return next.sort(
        (a, b) =>
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
      );
    });
    setNotice(
      wasEdit
        ? `Updated "${saved.name}" (${saved.code}).`
        : `Created "${saved.name}" (${saved.code}).`,
    );
  };

  const handleAddSeats = async (e, event) => {
    e.preventDefault();
    setError("");
    const count = Number(seatsInput);
    if (!Number.isInteger(count) || count < 1) {
      setError("Seats to add must be a whole number of at least 1");
      return;
    }

    setSeatsSubmitting(true);
    try {
      const updated = await eventsApi.addSeats(event.id, count);
      setEvents((prev) =>
        prev.map((item) => (item.id === event.id ? updated : item)),
      );
      setSeatsTargetId(null);
      setSeatsInput("25");
      setNotice(
        `Added ${count} seats to "${event.name}". Available seats: ${updated.seats}.`,
      );
    } catch (err) {
      setError(err.message || "Unable to add seats");
    } finally {
      setSeatsSubmitting(false);
    }
  };

  const handleDelete = async (event) => {
    setError("");
    setDeleteSubmitting(true);
    try {
      await eventsApi.remove(event.id);
      setEvents((prev) => prev.filter((item) => item.id !== event.id));
      setDeleteTargetId(null);
      setNotice(
        `Deleted "${event.name}". Any active bookings for this upcoming event were cancelled.`,
      );
    } catch (err) {
      setError(err.message || "Unable to delete event");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const totalSeats = events.reduce((sum, e) => sum + e.seats, 0);
    const soldOut = events.filter((e) => e.seats === 0).length;
    const byCategory = CATEGORIES.map((category) => {
      const items = events.filter((e) => e.category === category);
      return {
        category,
        label: CATEGORY_LABELS[category],
        count: items.length,
        seats: items.reduce((sum, e) => sum + e.seats, 0),
      };
    }).filter((row) => row.count > 0);
    const maxSeats = Math.max(...byCategory.map((r) => r.seats), 1);
    return {
      totalEvents: events.length,
      totalSeats,
      soldOut,
      activeCategories: byCategory.length,
      byCategory,
      maxSeats,
    };
  }, [events]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#191816] dark:text-[#f3f4f6]">
            Event Management
          </h1>
          <p className="mt-1 text-sm text-[#57534e] dark:text-neutral-400">
            Create upcoming events, update schedules, top up seat inventory, or
            remove cancelled listings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-10 px-4 py-2 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Add event
        </button>
      </div>

      {!loading && (
        <section
          aria-label="Inventory summary"
          className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-cream-200 dark:divide-obsidian-700"
        >
          <div className="p-5">
            <span className="text-xs text-[#857e75] dark:text-neutral-400">
              Upcoming events
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
              {stats.totalEvents}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#857e75] dark:text-neutral-400">
              Available seats
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
              {stats.totalSeats}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#857e75] dark:text-neutral-400">
              Sold-out events
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#92400e] dark:text-[#fbbf24] tabular-nums">
              {stats.soldOut}
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#857e75] dark:text-neutral-400">
              Active categories
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
              {stats.activeCategories}
            </p>
          </div>
        </section>
      )}

      {!loading && stats.byCategory.length > 0 && (
        <section
          aria-label="Seat inventory by category"
          className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs p-6 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-[#191816] dark:text-[#f3f4f6]">
              Seat inventory by category
            </h2>
            <span className="text-xs text-[#857e75] dark:text-neutral-400 tabular-nums">
              {stats.totalSeats} total open seats
            </span>
          </div>
          <div className="space-y-3">
            {stats.byCategory.map((row) => (
              <div key={row.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#191816] dark:text-neutral-200">
                    {row.label}{" "}
                    <span className="text-[#857e75] dark:text-neutral-500 font-normal">
                      ({row.count} {row.count === 1 ? "event" : "events"})
                    </span>
                  </span>
                  <span className="font-mono text-[#57534e] dark:text-neutral-300 tabular-nums">
                    {row.seats} seats
                  </span>
                </div>
                <div className="h-2 rounded-full bg-cream-100 dark:bg-obsidian-800 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: row.seats / stats.maxSeats }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "left center" }}
                    className="h-full bg-amber-brand dark:bg-electric-lime rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/35 px-5 py-3.5 text-sm text-[#065f46] dark:text-[#34d399] flex items-center justify-between gap-4"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-semibold text-[#065f46] dark:text-[#34d399] hover:opacity-80 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-3.5 text-sm text-[#991b1b] dark:text-[#f87171] flex items-center justify-between gap-4"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs font-medium text-[#991b1b] dark:text-[#f87171] hover:opacity-80 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div
          aria-label="Loading admin events"
          className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl p-6 space-y-4 animate-pulse"
        >
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-10 bg-cream-100 dark:bg-obsidian-800/70 rounded"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-[#191816] dark:text-[#f3f4f6]">
            No upcoming events
          </h2>
          <p className="mt-1.5 text-sm text-[#57534e] dark:text-neutral-400">
            Publish your first event to make tickets available for booking.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 min-h-10 px-5 py-2 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold transition-colors cursor-pointer"
          >
            Add first event
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-cream-200 dark:border-obsidian-700 bg-cream-100 dark:bg-obsidian-800/70 text-xs font-medium text-[#57534e] dark:text-neutral-300">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Schedule</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Seats</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200 dark:divide-obsidian-700 text-sm">
                {events.map((event) => {
                  const addingSeats = seatsTargetId === event.id;
                  const confirmingDelete = deleteTargetId === event.id;

                  return (
                    <tr
                      key={event.id}
                      className="hover:bg-[#fcfbfa] dark:hover:bg-[#1f242e]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-medium text-amber-ink dark:text-electric-lime whitespace-nowrap">
                        {event.code}
                      </td>
                      <td className="py-3.5 px-4 min-w-52">
                        <div className="font-medium text-[#191816] dark:text-[#f3f4f6]">
                          {event.name}
                        </div>
                        <div className="text-xs text-[#857e75] dark:text-neutral-400">
                          {event.venue}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#57534e] dark:text-neutral-300 whitespace-nowrap">
                        {CATEGORY_LABELS[event.category] || event.category}
                      </td>
                      <td className="py-3.5 px-4 text-[#57534e] dark:text-neutral-300 tabular-nums whitespace-nowrap">
                        {formatDateTime(event.dateTime)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#191816] dark:text-[#f3f4f6] whitespace-nowrap">
                        {formatCurrency(event.price)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          event.seats === 0
                            ? "text-[#991b1b] dark:text-[#f87171]"
                            : "text-[#191816] dark:text-[#f3f4f6]"
                        }`}
                      >
                        {event.seats}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {addingSeats ? (
                          <form
                            onSubmit={(e) => handleAddSeats(e, event)}
                            className="inline-flex items-center justify-end gap-1.5"
                          >
                            <label
                              htmlFor={`seats-input-${event.id}`}
                              className="sr-only"
                            >
                              Seats to add
                            </label>
                            <input
                              id={`seats-input-${event.id}`}
                              type="number"
                              min="1"
                              step="1"
                              value={seatsInput}
                              onChange={(e) => setSeatsInput(e.target.value)}
                              className="w-20 min-h-9 rounded-md border border-cream-300 dark:border-obsidian-700 bg-white dark:bg-obsidian-800 px-2 py-1 text-xs font-mono tabular-nums text-[#191816] dark:text-[#f3f4f6] focus:border-amber-brand dark:focus:border-electric-lime focus:outline-none"
                            />
                            <button
                              type="submit"
                              disabled={seatsSubmitting}
                              className="min-h-9 px-2.5 py-1 rounded-md bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-xs font-bold disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {seatsSubmitting ? "Adding..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSeatsTargetId(null)}
                              className="min-h-9 px-2 py-1 rounded-md border border-cream-300 dark:border-obsidian-700 text-xs text-[#57534e] dark:text-neutral-300 hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : confirmingDelete ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={deleteSubmitting}
                              onClick={() => handleDelete(event)}
                              className="min-h-9 px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {deleteSubmitting
                                ? "Deleting..."
                                : "Confirm delete"}
                            </button>
                            <button
                              type="button"
                              disabled={deleteSubmitting}
                              onClick={() => setDeleteTargetId(null)}
                              className="min-h-9 px-2 py-1 rounded-md border border-cream-300 dark:border-obsidian-700 text-xs text-[#57534e] dark:text-neutral-300 hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTargetId(null);
                                setSeatsTargetId(event.id);
                                setSeatsInput("25");
                              }}
                              className="min-h-9 px-2.5 py-1 rounded-md border border-cream-300 dark:border-obsidian-700 text-xs font-semibold text-amber-ink dark:text-electric-lime hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
                            >
                              Add seats
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(event)}
                              className="min-h-9 px-2.5 py-1 rounded-md border border-cream-300 dark:border-obsidian-700 text-xs font-medium text-[#57534e] dark:text-neutral-200 hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSeatsTargetId(null);
                                setDeleteTargetId(event.id);
                              }}
                              className="min-h-9 px-2.5 py-1 rounded-md border border-red-200 dark:border-red-900/60 text-xs font-medium text-[#991b1b] dark:text-[#f87171] hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EventFormModal
        open={formOpen}
        event={editingEvent}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        onSaved={handleSaved}
      />
    </div>
  );
}
