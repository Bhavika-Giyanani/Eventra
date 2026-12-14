import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  isBookingCancellable,
  isEventStarted,
  toDateTimeLocalValue,
} from "./format";

describe("format utilities and domain predicates", () => {
  it("formats rupee values cleanly", () => {
    expect(formatCurrency(0)).toBe("₹0");
    expect(formatCurrency(499.5)).toBe("₹499.5");
    expect(formatCurrency(2499)).toBe("₹2,499");
  });

  it("identifies whether an event has already started", () => {
    const now = new Date("2026-12-15T12:00:00.000Z");
    expect(isEventStarted({ dateTime: "2026-12-15T12:00:00.000Z" }, now)).toBe(
      true,
    );
    expect(isEventStarted({ dateTime: "2026-12-14T18:00:00.000Z" }, now)).toBe(
      true,
    );
    expect(isEventStarted({ dateTime: "2026-12-16T18:00:00.000Z" }, now)).toBe(
      false,
    );
  });

  it("allows cancellation only for confirmed bookings before event start", () => {
    const now = new Date("2026-12-15T12:00:00.000Z");
    expect(
      isBookingCancellable(
        { status: "CONFIRMED", eventDateTime: "2026-12-20T18:00:00.000Z" },
        now,
      ),
    ).toBe(true);
    expect(
      isBookingCancellable(
        { status: "CANCELLED", eventDateTime: "2026-12-20T18:00:00.000Z" },
        now,
      ),
    ).toBe(false);
    expect(
      isBookingCancellable(
        { status: "CONFIRMED", eventDateTime: "2026-12-10T18:00:00.000Z" },
        now,
      ),
    ).toBe(false);
  });

  it("converts valid timestamps to datetime-local strings", () => {
    const value = toDateTimeLocalValue("2099-05-10T14:30:00.000Z");
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(toDateTimeLocalValue("invalid")).toBe("");
  });
});
