const request = require("supertest");
const { createApp } = require("../src/app");
const { prisma, resetDb } = require("./helpers/db");
const { createUser, bearer } = require("./helpers/auth");
const { PAST, insertEvent } = require("./helpers/fixtures");

const api = request(createApp({ apiRouter: require("../src/routes") }));

const book = (who, eventId, tickets) =>
  api
    .post(`/api/events/${eventId}/book`)
    .set(bearer(who.token))
    .send({ tickets });
const cancel = (who, bookingId) =>
  api.post(`/api/bookings/${bookingId}/cancel`).set(bearer(who.token));
const myBookings = (who) => api.get("/api/bookings/me").set(bearer(who.token));
const seatsOf = async (eventId) =>
  (await prisma.event.findUnique({ where: { id: eventId } })).seats;

let admin;
let alice;
let bob;

beforeEach(async () => {
  await resetDb();
  admin = await createUser("ADMIN");
  alice = await createUser("USER", "alice@example.com");
  bob = await createUser("USER", "bob@example.com");
});
afterAll(() => prisma.$disconnect());

describe("POST /api/events/:id/book", () => {
  it("stores the booking with the total price and reduces the seats", async () => {
    const event = await insertEvent({ price: 499.5, seats: 10 });
    const res = await book(alice, event.id, 2);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      userId: alice.user.id,
      eventId: event.id,
      tickets: 2,
      totalPrice: 999,
      status: "CONFIRMED",
      eventName: "Event",
    });
    expect(res.body.bookedAt).toBeDefined();
    expect(await seatsOf(event.id)).toBe(8);
  });

  it("keeps the price from the time of booking when the event price changes later", async () => {
    const event = await insertEvent({ price: 499.5 });
    await book(alice, event.id, 2);
    await prisma.event.update({
      where: { id: event.id },
      data: { priceCents: 100 },
    });

    expect((await myBookings(alice)).body[0].totalPrice).toBe(999);
  });

  it("allows booking every remaining seat, after which the event is sold out", async () => {
    const event = await insertEvent({ seats: 3 });
    expect((await book(alice, event.id, 3)).status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);

    const res = await book(bob, event.id, 1);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Only 0 seats are available");
  });

  it.each([0, -1, 1.5, "2", null, undefined])(
    "rejects ticket count %p and changes nothing",
    async (tickets) => {
      const event = await insertEvent({ seats: 10 });
      const res = await book(alice, event.id, tickets);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain(
        "tickets must be a whole number of at least 1",
      );
      expect(await seatsOf(event.id)).toBe(10);
      expect(await prisma.booking.count()).toBe(0);
    },
  );

  it("rejects more tickets than seats available and changes nothing", async () => {
    const event = await insertEvent({ seats: 10 });
    const res = await book(alice, event.id, 11);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Only 10 seats are available");
    expect(await seatsOf(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("rejects an event that has already started", async () => {
    const event = await insertEvent({ dateTime: PAST });
    const res = await book(alice, event.id, 1);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("This event has already started");
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("returns 404 for unknown, deleted and non-numeric event ids", async () => {
    const deleted = await insertEvent({ deletedAt: new Date() });
    expect((await book(alice, 999999, 1)).status).toBe(404);
    expect((await book(alice, deleted.id, 1)).status).toBe(404);
    expect((await book(alice, "abc", 1)).status).toBe(404);
  });

  it("requires a login", async () => {
    const event = await insertEvent();
    expect(
      (await api.post(`/api/events/${event.id}/book`).send({ tickets: 1 }))
        .status,
    ).toBe(401);
  });

  it("never oversells when many requests compete for the last seats", async () => {
    const event = await insertEvent({ seats: 2 });
    const results = await Promise.all(
      Array.from({ length: 5 }, () => book(alice, event.id, 1)),
    );
    const statuses = results.map((res) => res.status);

    expect(statuses.filter((status) => status === 201)).toHaveLength(2);
    expect(
      statuses
        .filter((status) => status !== 201)
        .every((status) => [400, 409].includes(status)),
    ).toBe(true);
    expect(await seatsOf(event.id)).toBe(0);
    expect(await prisma.booking.count()).toBe(2);
  });
});

describe("GET /api/bookings/me", () => {
  it("returns only the caller's bookings, newest first, with event details", async () => {
    const first = await insertEvent({
      code: "A",
      name: "Event A",
      venue: "Hall A",
    });
    const second = await insertEvent({
      code: "B",
      name: "Event B",
      venue: "Hall B",
    });
    await book(alice, first.id, 1);
    await book(alice, second.id, 2);
    await book(bob, first.id, 1);

    const res = await myBookings(alice);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject({
      eventName: "Event B",
      venue: "Hall B",
      tickets: 2,
    });
    expect(res.body[1]).toMatchObject({ eventName: "Event A", tickets: 1 });
    expect(res.body[0].eventDateTime).toBeDefined();
    expect(res.body[0].id).toBeGreaterThan(res.body[1].id);
  });

  it("returns an empty list for a user with no bookings", async () => {
    expect((await myBookings(alice)).body).toEqual([]);
  });

  it("requires a login", async () => {
    expect((await api.get("/api/bookings/me")).status).toBe(401);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  const bookTickets = async (tickets = 3) => {
    const event = await insertEvent({ seats: 10 });
    const booking = (await book(alice, event.id, tickets)).body;
    return { event, booking };
  };
  const statusOf = async (id) =>
    (await prisma.booking.findUnique({ where: { id } })).status;

  it("marks the booking cancelled and returns its tickets to the event", async () => {
    const { event, booking } = await bookTickets(3);
    expect(await seatsOf(event.id)).toBe(7);

    const res = await cancel(alice, booking.id);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: booking.id,
      status: "CANCELLED",
      tickets: 3,
    });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("keeps cancelled bookings in the user's history", async () => {
    const { booking } = await bookTickets();
    await cancel(alice, booking.id);
    expect((await myBookings(alice)).body[0].status).toBe("CANCELLED");
  });

  it.each([
    ["another user", () => bob],
    ["an admin", () => admin],
  ])("does not let %s cancel someone else's booking", async (label, who) => {
    const { event, booking } = await bookTickets(3);
    const res = await cancel(who(), booking.id);

    expect(res.status).toBe(403);
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsOf(event.id)).toBe(7);
  });

  it("rejects cancelling twice and does not return the seats twice", async () => {
    const { event, booking } = await bookTickets(3);
    await cancel(alice, booking.id);
    const res = await cancel(alice, booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Booking is already cancelled");
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("returns the seats only once when two cancellations arrive together", async () => {
    const { event, booking } = await bookTickets(3);
    const results = await Promise.all([
      cancel(alice, booking.id),
      cancel(alice, booking.id),
    ]);

    expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("rejects cancelling once the event has started", async () => {
    const event = await insertEvent({ dateTime: PAST, seats: 5 });
    const booking = await prisma.booking.create({
      data: {
        userId: alice.user.id,
        eventId: event.id,
        tickets: 2,
        totalCents: 100000,
      },
    });
    const res = await cancel(alice, booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("The event has already started");
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsOf(event.id)).toBe(5);
  });

  it("returns 404 for unknown and non-numeric booking ids", async () => {
    expect((await cancel(alice, 999999)).status).toBe(404);
    expect((await cancel(alice, "abc")).status).toBe(404);
  });

  it("requires a login", async () => {
    const { booking } = await bookTickets();
    expect((await api.post(`/api/bookings/${booking.id}/cancel`)).status).toBe(
      401,
    );
  });
});
