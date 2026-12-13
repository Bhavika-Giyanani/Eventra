const { hasStarted, hasEnoughSeats, toDto } = require("../src/models/event");

const NOW = new Date("2030-06-01T12:00:00Z");

describe("hasStarted", () => {
  it.each([
    ["an earlier time", "2030-06-01T11:59:59Z", true],
    ["exactly now", "2030-06-01T12:00:00Z", true],
    ["a later time", "2030-06-01T12:00:01Z", false],
  ])("for %s", (label, dateTime, expected) => {
    expect(hasStarted({ dateTime }, NOW)).toBe(expected);
  });

  it("defaults to the current time", () => {
    expect(hasStarted({ dateTime: "2000-01-01T00:00:00Z" })).toBe(true);
    expect(hasStarted({ dateTime: "2999-01-01T00:00:00Z" })).toBe(false);
  });
});

describe("hasEnoughSeats", () => {
  it.each([
    [5, 5, true],
    [5, 6, false],
    [0, 1, false],
    [3, 1, true],
  ])(
    "with %i seats and %i tickets requested returns %s",
    (seats, tickets, expected) =>
      expect(hasEnoughSeats({ seats }, tickets)).toBe(expected),
  );
});

describe("toDto", () => {
  it("exposes price in rupees and hides internal fields", () => {
    const dto = toDto({
      id: 1,
      name: "Rock Night",
      priceCents: 49950,
      deletedAt: null,
    });
    expect(dto).toEqual({ id: 1, name: "Rock Night", price: 499.5 });
  });
});
