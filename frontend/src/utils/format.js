export const CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "other",
];

export const CATEGORY_LABELS = {
  concert: "Concert",
  conference: "Conference",
  sports: "Sports",
  theatre: "Theatre",
  other: "Other",
};

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Formats a rupee amount using Indian numbering (matching backend paise/rupee storage). */
export function formatCurrency(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "₹0";
  return inrFormatter.format(numeric);
}

/** Formats an ISO timestamp for readable event and booking schedules. */
export function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return dateTimeFormatter.format(date);
}

/** Mirrors backend event.hasStarted so UI disables booking once an event begins. */
export function isEventStarted(event, now = new Date()) {
  if (!event?.dateTime) return false;
  return new Date(event.dateTime) <= now;
}

/** Mirrors backend booking.isCancellable so Cancel only appears when permitted. */
export function isBookingCancellable(booking, now = new Date()) {
  if (!booking || booking.status !== "CONFIRMED") return false;
  if (!booking.eventDateTime) return false;
  return new Date(booking.eventDateTime) > now;
}

/** Converts an ISO date string into the local YYYY-MM-DDTHH:mm format for datetime-local inputs. */
export function toDateTimeLocalValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
