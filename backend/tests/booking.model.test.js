const { totalCents, isCancellable, toDto } = require("../src/models/booking");

const NOW = new Date("2030-06-01T12:00:00Z");
const upcoming = { dateTime: "2030-06-02T12:00:00Z" };
const started = { dateTime: "2030-06-01T11:00:00Z" };

describe("totalCents", () => {
  it("multiplies price by tickets without floating point error", () => {
    expect(totalCents(49950, 3)).toBe(149850);
    expect(totalCents(1999, 1)).toBe(1999);
  });
});

describe("isCancellable", () => {
  it("allows a confirmed booking for an upcoming event", () => {
    expect(isCancellable({ status: "CONFIRMED" }, upcoming, NOW)).toBe(true);
  });
  it("rejects a booking that is already cancelled", () => {
    expect(isCancellable({ status: "CANCELLED" }, upcoming, NOW)).toBe(false);
  });
  it("rejects a booking once the event has started", () => {
    expect(isCancellable({ status: "CONFIRMED" }, started, NOW)).toBe(false);
  });
});

describe("toDto", () => {
  const booking = { id: 7, tickets: 2, status: "CONFIRMED", totalCents: 99900 };

  it("converts the total to rupees", () => {
    expect(toDto(booking)).toEqual({
      id: 7,
      tickets: 2,
      status: "CONFIRMED",
      totalPrice: 999,
    });
  });
  it('flattens the joined event for the "My bookings" page', () => {
    const event = {
      name: "Rock Night",
      venue: "Arena",
      dateTime: "2030-06-02T12:00:00Z",
      seats: 4,
    };
    expect(toDto({ ...booking, event })).toMatchObject({
      totalPrice: 999,
      eventName: "Rock Night",
      venue: "Arena",
      eventDateTime: "2030-06-02T12:00:00Z",
    });
    expect(toDto({ ...booking, event })).not.toHaveProperty("event");
  });
});
