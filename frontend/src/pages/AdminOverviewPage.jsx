import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { eventsApi } from "../api/client";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  formatCurrency,
  formatDateTime,
} from "../utils/format";

const LOW_SEAT_THRESHOLD = 15;

export function AdminOverviewPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [restockingId, setRestockingId] = useState(null);

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active)
          setError(err.message || "Failed to load inventory overview");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickRestock = async (event, amount = 25) => {
    setError("");
    setNotice("");
    setRestockingId(event.id);
    try {
      const updated = await eventsApi.addSeats(event.id, amount);
      setEvents((prev) =>
        prev.map((item) => (item.id === event.id ? updated : item)),
      );
      setNotice(
        `Added ${amount} seats to "${event.name}". Available seats: ${updated.seats}.`,
      );
    } catch (err) {
      setError(err.message || "Unable to add seats");
    } finally {
      setRestockingId(null);
    }
  };

  const metrics = useMemo(() => {
    const totalSeats = events.reduce((sum, e) => sum + e.seats, 0);
    const inventoryValue = events.reduce(
      (sum, e) => sum + e.seats * Number(e.price || 0),
      0,
    );
    const attentionEvents = events.filter((e) => e.seats <= LOW_SEAT_THRESHOLD);
    const soldOutCount = events.filter((e) => e.seats === 0).length;

    const categoryRows = CATEGORIES.map((category) => {
      const items = events.filter((e) => e.category === category);
      const seats = items.reduce((sum, e) => sum + e.seats, 0);
      const value = items.reduce(
        (sum, e) => sum + e.seats * Number(e.price || 0),
        0,
      );
      const avgPrice =
        items.length > 0
          ? items.reduce((sum, e) => sum + Number(e.price || 0), 0) /
            items.length
          : 0;
      return {
        category,
        label: CATEGORY_LABELS[category],
        count: items.length,
        seats,
        avgPrice,
        value,
      };
    }).filter((row) => row.count > 0);

    const maxCategorySeats = Math.max(...categoryRows.map((r) => r.seats), 1);

    const nextSchedule = [...events]
      .sort(
        (a, b) =>
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime(),
      )
      .slice(0, 5);

    return {
      totalEvents: events.length,
      totalSeats,
      inventoryValue,
      attentionEvents,
      soldOutCount,
      categoryRows,
      maxCategorySeats,
      nextSchedule,
    };
  }, [events]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#191816] dark:text-[#f3f4f6]">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#57534e] dark:text-neutral-400">
            Monitor upcoming seat capacity, inventory alerts, and category
            pricing across Eventra.
          </p>
        </div>

        <Link
          to="/admin"
          className="min-h-10 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold transition-colors whitespace-nowrap shrink-0"
        >
          Manage events
        </Link>
      </div>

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
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-3.5 text-sm text-[#991b1b] dark:text-[#f87171]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          aria-label="Loading admin overview"
          className="space-y-6 animate-pulse"
        >
          <div className="h-24 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl" />
            <div className="h-64 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          <section
            aria-label="Key inventory metrics"
            className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-cream-200 dark:divide-obsidian-700"
          >
            <div className="p-5">
              <span className="text-xs text-[#857e75] dark:text-neutral-400">
                Upcoming events
              </span>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
                {metrics.totalEvents}
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#857e75] dark:text-neutral-400">
                Open seats
              </span>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
                {metrics.totalSeats}
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#857e75] dark:text-neutral-400">
                Open inventory value
              </span>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#191816] dark:text-[#f3f4f6] tabular-nums">
                {formatCurrency(metrics.inventoryValue)}
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#857e75] dark:text-neutral-400">
                Low / sold-out alerts
              </span>
              <p
                className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                  metrics.attentionEvents.length > 0
                    ? "text-[#92400e] dark:text-[#fbbf24]"
                    : "text-[#065f46] dark:text-[#34d399]"
                }`}
              >
                {metrics.attentionEvents.length}
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section
              aria-label="Seat inventory alerts"
              className="lg:col-span-6 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-cream-200 dark:border-obsidian-700">
                  <h2 className="font-display text-base font-semibold text-[#191816] dark:text-[#f3f4f6]">
                    Inventory alerts
                  </h2>
                  <span className="text-xs text-[#857e75] dark:text-neutral-400 tabular-nums">
                    {metrics.soldOutCount} sold out · ≤{LOW_SEAT_THRESHOLD}{" "}
                    seats
                  </span>
                </div>

                {metrics.attentionEvents.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#57534e] dark:text-neutral-400">
                    All upcoming events have healthy seat capacity.
                  </p>
                ) : (
                  <ul className="divide-y divide-cream-200 dark:divide-obsidian-700 mt-1">
                    {metrics.attentionEvents.map((event) => {
                      const soldOut = event.seats === 0;
                      const busy = restockingId === event.id;
                      return (
                        <li
                          key={event.id}
                          className="py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#191816] dark:text-[#f3f4f6] truncate">
                              {event.name}
                            </p>
                            <p className="text-xs text-[#857e75] dark:text-neutral-400 mt-0.5 tabular-nums">
                              <span className="font-mono text-amber-ink dark:text-electric-lime">
                                {event.code}
                              </span>{" "}
                              ·{" "}
                              <span
                                className={
                                  soldOut
                                    ? "font-semibold text-[#991b1b] dark:text-[#f87171]"
                                    : "font-semibold text-[#92400e] dark:text-[#fbbf24]"
                                }
                              >
                                {soldOut
                                  ? "Sold out"
                                  : `${event.seats} seats left`}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleQuickRestock(event, 25)}
                            className="min-h-9 px-3 py-1.5 rounded-lg border border-cream-300 dark:border-obsidian-700 text-xs font-semibold text-amber-ink dark:text-electric-lime hover:bg-cream-100 dark:hover:bg-obsidian-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {busy ? "Adding..." : "+25 seats"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="pt-4 mt-2 border-t border-cream-200 dark:border-obsidian-700">
                <Link
                  to="/admin"
                  className="text-xs font-semibold text-amber-ink dark:text-electric-lime hover:text-amber-brand-hover dark:hover:text-electric-lime-hover underline underline-offset-4"
                >
                  Open full event inventory table
                </Link>
              </div>
            </section>

            <section
              aria-label="Upcoming schedule"
              className="lg:col-span-6 bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs p-6"
            >
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-cream-200 dark:border-obsidian-700">
                <h2 className="font-display text-base font-semibold text-[#191816] dark:text-[#f3f4f6]">
                  Next on the schedule
                </h2>
                <span className="text-xs text-[#857e75] dark:text-neutral-400">
                  Soonest first
                </span>
              </div>

              {metrics.nextSchedule.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#57534e] dark:text-neutral-400">
                  No upcoming events scheduled yet.
                </p>
              ) : (
                <ul className="divide-y divide-cream-200 dark:divide-obsidian-700 mt-1">
                  {metrics.nextSchedule.map((event) => (
                    <li
                      key={event.id}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#191816] dark:text-[#f3f4f6] truncate">
                          {event.name}
                        </p>
                        <p className="text-xs text-[#57534e] dark:text-neutral-400 mt-0.5 truncate">
                          {event.venue} ·{" "}
                          <span className="tabular-nums">
                            {formatDateTime(event.dateTime)}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block font-mono text-xs font-semibold text-[#065f46] dark:text-[#34d399] tabular-nums">
                          {event.seats} seats
                        </span>
                        <span className="block font-mono text-xs text-[#857e75] dark:text-neutral-400 tabular-nums">
                          {formatCurrency(event.price)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {metrics.categoryRows.length > 0 && (
            <section
              aria-label="Category inventory breakdown"
              className="bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-xs p-6"
            >
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-cream-200 dark:border-obsidian-700">
                <h2 className="font-display text-base font-semibold text-[#191816] dark:text-[#f3f4f6]">
                  Category capacity and pricing
                </h2>
                <span className="text-xs text-[#857e75] dark:text-neutral-400 tabular-nums">
                  {metrics.categoryRows.length} active categories
                </span>
              </div>

              <div className="overflow-x-auto mt-3">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-cream-200 dark:border-obsidian-700 text-xs font-medium text-[#857e75] dark:text-neutral-400">
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 px-4 text-right">Events</th>
                      <th className="py-2.5 px-4 text-right">Avg. Price</th>
                      <th className="py-2.5 px-4 text-right">Open Seats</th>
                      <th className="py-2.5 px-4 w-44">Capacity Share</th>
                      <th className="py-2.5 pl-4 text-right">
                        Inventory Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200 dark:divide-obsidian-700 text-sm">
                    {metrics.categoryRows.map((row) => (
                      <tr
                        key={row.category}
                        className="hover:bg-[#fcfbfa] dark:hover:bg-[#1f242e]/60 transition-colors"
                      >
                        <td className="py-3 pr-4 font-medium text-[#191816] dark:text-[#f3f4f6]">
                          {row.label}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#57534e] dark:text-neutral-300">
                          {row.count}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#57534e] dark:text-neutral-300">
                          {formatCurrency(row.avgPrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#191816] dark:text-[#f3f4f6] font-medium">
                          {row.seats}
                        </td>
                        <td className="py-3 px-4">
                          <div className="h-2 rounded-full bg-cream-100 dark:bg-obsidian-800 overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{
                                scaleX: row.seats / metrics.maxCategorySeats,
                              }}
                              transition={{
                                duration: 0.3,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              style={{ transformOrigin: "left center" }}
                              className="h-full bg-amber-brand dark:bg-electric-lime rounded-full"
                            />
                          </div>
                        </td>
                        <td className="py-3 pl-4 text-right font-mono tabular-nums text-[#191816] dark:text-[#f3f4f6]">
                          {formatCurrency(row.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
