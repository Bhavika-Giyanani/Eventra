import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { eventsApi } from "../api/client";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  toDateTimeLocalValue,
} from "../utils/format";

const FIELD_INPUT_CLASS =
  "w-full min-h-10 rounded-lg border border-cream-300 dark:border-obsidian-700 bg-white dark:bg-obsidian-800 px-3 py-2 text-sm text-[#191816] dark:text-[#f3f4f6] placeholder:text-[#857e75] dark:placeholder:text-neutral-500 focus:border-amber-brand dark:focus:border-electric-lime focus:outline-none focus:ring-2 focus:ring-amber-brand/20 dark:focus:ring-electric-lime/20 transition-colors";

function buildInitialState(event) {
  if (!event) {
    return {
      code: "",
      name: "",
      venue: "",
      category: "concert",
      dateTime: "",
      price: "",
      seats: "100",
    };
  }
  return {
    code: event.code || "",
    name: event.name || "",
    venue: event.venue || "",
    category: event.category || "concert",
    dateTime: toDateTimeLocalValue(event.dateTime),
    price: String(event.price ?? ""),
    seats: String(event.seats ?? "0"),
  };
}

function EventFormDialogContent({ event, onClose, onSaved }) {
  const isEditing = Boolean(event);
  const [form, setForm] = useState(() => buildInitialState(event));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitting, onClose]);

  const setField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const code = form.code.trim();
    const name = form.name.trim();
    const venue = form.venue.trim();
    const parsedDate = new Date(form.dateTime);
    const price = Number(form.price);
    const seats = Number(form.seats);

    if (!code) return setError("Event code is required");
    if (!name) return setError("Event name is required");
    if (!venue) return setError("Venue is required");
    if (!form.dateTime || Number.isNaN(parsedDate.getTime())) {
      return setError("A valid date and time is required");
    }
    if (form.price === "" || !Number.isFinite(price) || price < 0) {
      return setError("Price must be a non-negative number");
    }
    if (!isEditing && (!Number.isInteger(seats) || seats < 0)) {
      return setError("Initial seats must be a whole number of at least 0");
    }

    const details = {
      code,
      name,
      venue,
      category: form.category,
      dateTime: parsedDate.toISOString(),
      price,
    };

    setSubmitting(true);
    try {
      const saved = isEditing
        ? await eventsApi.update(event.id, details)
        : await eventsApi.create({ ...details, seats });
      onSaved(saved, isEditing);
    } catch (err) {
      setError(err.message || "Unable to save event");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      key="event-form-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-40 bg-black/55 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg overflow-hidden bg-white dark:bg-obsidian-900 border border-cream-200 dark:border-obsidian-700 rounded-xl shadow-2xl my-8"
      >
        <div
          className="h-1 w-full bg-amber-brand dark:bg-electric-lime"
          aria-hidden="true"
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-cream-200 dark:border-obsidian-700">
            <div>
              <h2
                id="event-form-title"
                className="font-display text-xl font-bold text-[#191816] dark:text-[#f3f4f6]"
              >
                {isEditing ? "Edit event" : "Add new event"}
              </h2>
              <p className="mt-1 text-xs text-[#857e75] dark:text-neutral-400">
                {isEditing
                  ? "Update schedule or pricing. Use Add Seats to adjust ticket inventory."
                  : "Publish a new upcoming event for users to search and book."}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close event form"
              className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-[#857e75] dark:text-neutral-400 hover:text-[#191816] dark:hover:text-white hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
            >
              ×
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="event-code"
                  className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
                >
                  Event code
                </label>
                <input
                  id="event-code"
                  name="code"
                  type="text"
                  value={form.code}
                  onChange={setField("code")}
                  placeholder="CNRT-101"
                  className={`${FIELD_INPUT_CLASS} font-mono`}
                />
              </div>

              <div>
                <label
                  htmlFor="event-category"
                  className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
                >
                  Category
                </label>
                <select
                  id="event-category"
                  name="category"
                  value={form.category}
                  onChange={setField("category")}
                  className={FIELD_INPUT_CLASS}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {CATEGORY_LABELS[category]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="event-name"
                className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
              >
                Event name
              </label>
              <input
                id="event-name"
                name="name"
                type="text"
                value={form.name}
                onChange={setField("name")}
                placeholder="Rock Night Live"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="event-venue"
                className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
              >
                Venue
              </label>
              <input
                id="event-venue"
                name="venue"
                type="text"
                value={form.venue}
                onChange={setField("venue")}
                placeholder="Grand Arena, Mumbai"
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="event-datetime"
                  className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
                >
                  Date and time
                </label>
                <input
                  id="event-datetime"
                  name="dateTime"
                  type="datetime-local"
                  value={form.dateTime}
                  onChange={setField("dateTime")}
                  className={`${FIELD_INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="event-price"
                  className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
                >
                  Ticket price (₹)
                </label>
                <input
                  id="event-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={setField("price")}
                  placeholder="499.50"
                  className={`${FIELD_INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            </div>

            {!isEditing && (
              <div>
                <label
                  htmlFor="event-seats"
                  className="block text-xs font-medium text-[#57534e] dark:text-neutral-300 mb-1"
                >
                  Initial seats
                </label>
                <input
                  id="event-seats"
                  name="seats"
                  type="number"
                  min="0"
                  step="1"
                  value={form.seats}
                  onChange={setField("seats")}
                  className={`${FIELD_INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="min-h-10 px-4 py-2 rounded-lg border border-cream-300 dark:border-obsidian-700 text-sm font-medium text-[#57534e] dark:text-neutral-200 hover:bg-cream-100 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-10 px-5 py-2 rounded-lg bg-amber-brand hover:bg-amber-brand-hover text-white dark:bg-electric-lime dark:hover:bg-electric-lime-hover dark:text-black text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting
                  ? "Saving..."
                  : isEditing
                    ? "Save changes"
                    : "Create event"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function EventFormModal({ open, event, onClose, onSaved }) {
  return (
    <AnimatePresence>
      {open && (
        <EventFormDialogContent
          key={event ? `edit-${event.id}` : "create-event"}
          event={event}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </AnimatePresence>
  );
}
