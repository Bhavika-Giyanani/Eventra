import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { eventsApi } from "../api/client";
import { BookingModal } from "../components/BookingModal";
import { EventCard } from "../components/EventCard";
import { CATEGORIES, CATEGORY_LABELS, formatCurrency } from "../utils/format";

const EMPTY_FILTERS = {
  name: "",
  venue: "",
  category: "",
  from: "",
  to: "",
  minPrice: "",
  maxPrice: "",
};

const INPUT_CLASS =
  "w-full min-h-10 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 px-3 py-2 text-sm text-ink-950 dark:text-[#F1F1F2] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-700 dark:focus:border-lime-300 focus:outline-none focus:ring-2 focus:ring-brand-700/20 dark:focus:ring-lime-300/20 transition-colors";

export function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const fetchEvents = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const hasFilters = Object.values(activeFilters).some(
        (v) => String(v).trim() !== "",
      );
      const data = hasFilters
        ? await eventsApi.search(activeFilters)
        : await eventsApi.list();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load upcoming events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load upcoming events");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCategorySelect = (category) => {
    const next = { ...filters, category };
    setFilters(next);
    fetchEvents(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    fetchEvents(EMPTY_FILTERS);
  };

  const handleBooked = (booking, bookedEvent) => {
    setSelectedEvent(null);
    setEvents((prev) =>
      prev.map((item) =>
        item.id === bookedEvent.id
          ? { ...item, seats: Math.max(0, item.seats - booking.tickets) }
          : item,
      ),
    );
    setConfirmation({
      eventName: booking.eventName || bookedEvent.name,
      tickets: booking.tickets,
      totalPrice: booking.totalPrice,
    });
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => String(v).trim() !== "",
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-950 dark:text-[#F1F1F2]">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse upcoming schedules, filter by venue, date, or price, and book
            seats instantly.
          </p>
        </div>
        {!loading && (
          <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {events.length} {events.length === 1 ? "event" : "events"} shown
          </p>
        )}
      </div>

      {confirmation && (
        <div
          role="status"
          className="rounded-xl border border-brand-700/20 dark:border-lime-300/30 bg-brand-50 dark:bg-brand-700/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-brand-900 dark:text-brand-50"
        >
          <div>
            <span className="font-semibold">Booking confirmed.</span> Reserved{" "}
            <span className="tabular-nums font-medium">
              {confirmation.tickets}
            </span>{" "}
            {confirmation.tickets === 1 ? "ticket" : "tickets"} for{" "}
            <span className="font-medium">{confirmation.eventName}</span> (
            <span className="font-mono tabular-nums">
              {formatCurrency(confirmation.totalPrice)}
            </span>
            ).
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/bookings"
              className="font-medium text-brand-700 dark:text-lime-300 underline underline-offset-4 hover:text-brand-800 dark:hover:text-lime-400"
            >
              View My Bookings
            </Link>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="text-xs text-brand-700 dark:text-brand-400 hover:text-brand-900 dark:hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <section
        aria-label="Search and filter events"
        className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-5 shadow-xs space-y-4"
      >
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-brand-700/10 dark:border-ink-800"
        >
          <button
            type="button"
            onClick={() => handleCategorySelect("")}
            className={`min-h-9 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              filters.category === ""
                ? "bg-brand-700 text-white dark:bg-lime-300 dark:text-ink-950 font-semibold"
                : "bg-brand-50/80 dark:bg-ink-800 text-brand-800 dark:text-slate-300 hover:bg-brand-100/80 dark:hover:bg-ink-700"
            }`}
          >
            All categories
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategorySelect(category)}
              className={`min-h-9 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filters.category === category
                  ? "bg-brand-700 text-white dark:bg-lime-300 dark:text-ink-950 font-semibold"
                  : "bg-brand-50/80 dark:bg-ink-800 text-brand-800 dark:text-slate-300 hover:bg-brand-100/80 dark:hover:bg-ink-700"
              }`}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <div>
            <label
              htmlFor="filter-name"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Event name
            </label>
            <input
              id="filter-name"
              type="text"
              value={filters.name}
              onChange={handleFilterChange("name")}
              placeholder="Search name"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="filter-venue"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Venue
            </label>
            <input
              id="filter-venue"
              type="text"
              value={filters.venue}
              onChange={handleFilterChange("venue")}
              placeholder="City or arena"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="filter-from"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              From date
            </label>
            <input
              id="filter-from"
              type="date"
              value={filters.from}
              onChange={handleFilterChange("from")}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>

          <div>
            <label
              htmlFor="filter-to"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              To date
            </label>
            <input
              id="filter-to"
              type="date"
              value={filters.to}
              onChange={handleFilterChange("to")}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor="filter-min-price"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Min ₹
              </label>
              <input
                id="filter-min-price"
                type="number"
                min="0"
                step="any"
                value={filters.minPrice}
                onChange={handleFilterChange("minPrice")}
                placeholder="0"
                className="w-full min-h-10 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 px-2.5 py-2 text-sm font-mono tabular-nums text-ink-950 dark:text-[#F1F1F2] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-700 dark:focus:border-lime-300 focus:outline-none focus:ring-2 focus:ring-brand-700/20 dark:focus:ring-lime-300/20 transition-colors"
              />
            </div>
            <div>
              <label
                htmlFor="filter-max-price"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Max ₹
              </label>
              <input
                id="filter-max-price"
                type="number"
                min="0"
                step="any"
                value={filters.maxPrice}
                onChange={handleFilterChange("maxPrice")}
                placeholder="5000"
                className="w-full min-h-10 rounded-lg border border-slate-300 dark:border-ink-700 bg-[#FDFDFD] dark:bg-ink-950 px-2.5 py-2 text-sm font-mono tabular-nums text-ink-950 dark:text-[#F1F1F2] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-700 dark:focus:border-lime-300 focus:outline-none focus:ring-2 focus:ring-brand-700/20 dark:focus:ring-lime-300/20 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="flex-1 min-h-10 px-4 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-10 px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-ink-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        </form>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-4 flex items-center justify-between gap-4 text-sm text-red-800 dark:text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchEvents(filters)}
            className="font-medium underline underline-offset-4 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div
          aria-label="Loading events"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-6 h-64 animate-pulse"
            >
              <div className="h-3 w-28 bg-brand-100 dark:bg-ink-800 rounded mb-4" />
              <div className="h-5 w-3/4 bg-brand-100 dark:bg-ink-800 rounded mb-6" />
              <div className="space-y-3">
                <div className="h-3 w-full bg-brand-50 dark:bg-ink-800/60 rounded" />
                <div className="h-3 w-5/6 bg-brand-50 dark:bg-ink-800/60 rounded" />
                <div className="h-3 w-2/3 bg-brand-50 dark:bg-ink-800/60 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-[#FDFDFD] dark:bg-ink-900 border border-brand-700/15 dark:border-ink-800 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-ink-950 dark:text-[#F1F1F2]">
            No matching events
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {hasActiveFilters
              ? "Try broadening your search terms, date window, or price limits."
              : "There are no upcoming events scheduled right now."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 min-h-10 px-4 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white dark:bg-lime-300 dark:hover:bg-lime-400 dark:text-ink-950 text-sm font-semibold transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              index={index}
              onBook={setSelectedEvent}
            />
          ))}
        </div>
      )}

      <BookingModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBooked}
      />
    </div>
  );
}
