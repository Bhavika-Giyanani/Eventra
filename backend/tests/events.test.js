const request = require("supertest");
const { createApp } = require("../src/app");
const { prisma, resetDb } = require("./helpers/db");
const { createUser, bearer } = require("./helpers/auth");
const { FUTURE, PAST, insertEvent } = require("./helpers/fixtures");

const api = request(createApp({ apiRouter: require("../src/routes") }));
// const FUTURE = "2099-01-01T18:00:00.000Z";
// const PAST = "2000-01-01T18:00:00.000Z";

const validEvent = {
  code: "RCK1",
  name: "Rock Night",
  venue: "Grand Arena",
  category: "concert",
  dateTime: FUTURE,
  price: 499.5,
  seats: 10,
};

/** Inserts an event directly, so tests can set up past or deleted events the API would not allow. */
// const insertEvent = ({ price = 500, dateTime = FUTURE, ...rest } = {}) =>
//   prisma.event.create({
//     data: {
//       code: "EVT",
//       name: "Event",
//       venue: "Venue",
//       category: "concert",
//       seats: 10,
//       ...rest,
//       dateTime: new Date(dateTime),
//       priceCents: Math.round(price * 100),
//     },
//   });

let admin;
let user;

beforeEach(async () => {
  await resetDb();
  admin = await createUser("ADMIN");
  user = await createUser("USER");
});
afterAll(() => prisma.$disconnect());

describe("POST /api/events", () => {
  const create = (body, who = admin) =>
    api.post("/api/events").set(bearer(who.token)).send(body);

  it("lets an admin create an event and returns the price in rupees", async () => {
    const res = await create(validEvent);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      code: "RCK1",
      name: "Rock Night",
      price: 499.5,
      seats: 10,
    });
    expect(res.body).not.toHaveProperty("priceCents");
    expect(res.body.id).toBeDefined();
  });

  it("rejects normal users and anonymous requests without saving anything", async () => {
    expect((await create(validEvent, user)).status).toBe(403);
    expect((await api.post("/api/events").send(validEvent)).status).toBe(401);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects a duplicate event code", async () => {
    await create(validEvent);
    const res = await create({ ...validEvent, name: "Other" });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Event code already exists");
    expect(await prisma.event.count()).toBe(1);
  });

  it.each([
    [{ code: "" }, "code is required"],
    [{ price: -5 }, "price must be a non-negative number"],
    [{ seats: -1 }, "seats must be a whole number of at least 0"],
    [{ seats: 1.5 }, "seats must be a whole number of at least 0"],
    [{ category: "party" }, "category must be one of"],
    [{ dateTime: "someday" }, "dateTime is invalid"],
  ])("rejects invalid input %j", async (change, message) => {
    const res = await create({ ...validEvent, ...change });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain(message);
  });
});

describe("GET /api/events", () => {
  it("lists only upcoming, undeleted events, soonest first", async () => {
    await insertEvent({ code: "LATER", dateTime: "2099-02-01T10:00:00Z" });
    await insertEvent({ code: "SOON", dateTime: "2099-01-01T10:00:00Z" });
    await insertEvent({ code: "OLD", dateTime: PAST });
    await insertEvent({ code: "GONE", deletedAt: new Date() });

    const res = await api.get("/api/events").set(bearer(user.token));
    expect(res.status).toBe(200);
    expect(res.body.map((e) => e.code)).toEqual(["SOON", "LATER"]);
  });

  it("returns an empty list when there are no events", async () => {
    const res = await api.get("/api/events").set(bearer(user.token));
    expect(res.body).toEqual([]);
  });
});

describe("GET /api/events/search", () => {
  const search = (query) =>
    api.get(`/api/events/search?${query}`).set(bearer(user.token));
  const codes = (res) => res.body.map((e) => e.code);

  beforeEach(async () => {
    await insertEvent({
      code: "ROCK",
      name: "Rock Night",
      venue: "Grand Arena",
      category: "concert",
      dateTime: "2099-03-10T18:00:00Z",
      price: 500,
    });
    await insertEvent({
      code: "JAZZ",
      name: "Jazz Evening",
      venue: "Blue Hall",
      category: "theatre",
      dateTime: "2099-04-15T20:00:00Z",
      price: 1500,
    });
    await insertEvent({
      code: "CONF",
      name: "Dev Conference",
      venue: "Grand Hotel",
      category: "conference",
      dateTime: "2099-05-20T09:00:00Z",
      price: 3000,
    });
  });

  it.each([
    ["name=rock", ["ROCK"]],
    ["name=NIGHT", ["ROCK"]],
    ["venue=grand", ["ROCK", "CONF"]],
    ["category=THEATRE", ["JAZZ"]],
    ["minPrice=1000", ["JAZZ", "CONF"]],
    ["maxPrice=1500", ["ROCK", "JAZZ"]],
    ["minPrice=1000&maxPrice=2000", ["JAZZ"]],
    ["from=2099-04-01", ["JAZZ", "CONF"]],
    ["to=2099-04-15", ["ROCK", "JAZZ"]],
    ["from=2099-03-01&to=2099-04-30", ["ROCK", "JAZZ"]],
    ["venue=grand&maxPrice=1000", ["ROCK"]],
    ["name=nothing", []],
    ["name=", ["ROCK", "JAZZ", "CONF"]],
  ])("filters by %s", async (query, expected) => {
    const res = await search(query);
    expect(res.status).toBe(200);
    expect(codes(res)).toEqual(expected);
  });

  it("never returns past or deleted events", async () => {
    await insertEvent({
      code: "OLDROCK",
      name: "Rock Night Old",
      dateTime: PAST,
    });
    await insertEvent({
      code: "GONEROCK",
      name: "Rock Night Gone",
      deletedAt: new Date(),
    });
    expect(codes(await search("name=rock"))).toEqual(["ROCK"]);
  });

  it.each([
    ["minPrice=abc", "minPrice must be a number"],
    ["maxPrice=abc", "maxPrice must be a number"],
    ["from=notadate", "from is not a valid date"],
    ["to=notadate", "to is not a valid date"],
  ])("rejects invalid filter %s", async (query, message) => {
    const res = await search(query);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(message);
  });

  it("requires a login", async () => {
    expect((await api.get("/api/events/search")).status).toBe(401);
  });
});

describe("PUT /api/events/:id", () => {
  const update = (id, body, who = admin) =>
    api.put(`/api/events/${id}`).set(bearer(who.token)).send(body);
  let event;
  beforeEach(async () => {
    event = await insertEvent({ code: "RCK1", seats: 10 });
  });

  it("updates the details but never the seats", async () => {
    const res = await update(event.id, {
      ...validEvent,
      name: "Renamed",
      price: 99,
      seats: 999,
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: "Renamed", price: 99, seats: 10 });
  });

  it("allows an event to keep its own code", async () => {
    expect((await update(event.id, validEvent)).status).toBe(200);
  });

  it("rejects a code that belongs to another event", async () => {
    await insertEvent({ code: "OTHER" });
    const res = await update(event.id, { ...validEvent, code: "OTHER" });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Event code already exists");
  });

  it("rejects normal users, invalid bodies and unknown or deleted events", async () => {
    expect((await update(event.id, validEvent, user)).status).toBe(403);
    expect((await update(event.id, { ...validEvent, price: -1 })).status).toBe(
      400,
    );
    expect((await update(999999, validEvent)).status).toBe(404);
    expect((await update("abc", validEvent)).status).toBe(404);
    await prisma.event.update({
      where: { id: event.id },
      data: { deletedAt: new Date() },
    });
    expect((await update(event.id, validEvent)).status).toBe(404);
  });
});

describe("POST /api/events/:id/add-seats", () => {
  const addSeats = (id, seats, who = admin) =>
    api
      .post(`/api/events/${id}/add-seats`)
      .set(bearer(who.token))
      .send({ seats });
  let event;
  beforeEach(async () => {
    event = await insertEvent({ seats: 10 });
  });

  it("adds seats to the existing count", async () => {
    const res = await addSeats(event.id, 50);
    expect(res.status).toBe(200);
    expect(res.body.seats).toBe(60);
  });

  it.each([0, -1, 1.5, "5", undefined])(
    "rejects %p and leaves seats unchanged",
    async (seats) => {
      const res = await addSeats(event.id, seats);
      expect(res.status).toBe(400);
      expect(
        (await prisma.event.findUnique({ where: { id: event.id } })).seats,
      ).toBe(10);
    },
  );

  it("rejects normal users and unknown events", async () => {
    expect((await addSeats(event.id, 5, user)).status).toBe(403);
    expect((await addSeats(999999, 5)).status).toBe(404);
  });
});

describe("DELETE /api/events/:id", () => {
  const remove = (id, who = admin) =>
    api.delete(`/api/events/${id}`).set(bearer(who.token));
  const addBooking = (eventId) =>
    prisma.booking.create({
      data: { userId: user.user.id, eventId, tickets: 2, totalCents: 100000 },
    });

  it("soft deletes: the event disappears from the API but the row stays", async () => {
    const event = await insertEvent();
    expect((await remove(event.id)).status).toBe(204);

    const list = await api.get("/api/events").set(bearer(user.token));
    expect(list.body).toEqual([]);
    expect(
      (await prisma.event.findUnique({ where: { id: event.id } })).deletedAt,
    ).not.toBeNull();
    expect((await remove(event.id)).status).toBe(404);
  });

  it("cancels confirmed bookings of an upcoming event but keeps the booking records", async () => {
    const event = await insertEvent();
    const booking = await addBooking(event.id);
    await remove(event.id);
    expect(
      (await prisma.booking.findUnique({ where: { id: booking.id } })).status,
    ).toBe("CANCELLED");
  });

  it("leaves bookings of an event that already started untouched", async () => {
    const event = await insertEvent({ dateTime: PAST });
    const booking = await addBooking(event.id);
    await remove(event.id);
    expect(
      (await prisma.booking.findUnique({ where: { id: booking.id } })).status,
    ).toBe("CONFIRMED");
  });

  it("rejects normal users and unknown events", async () => {
    const event = await insertEvent();
    expect((await remove(event.id, user)).status).toBe(403);
    expect((await remove(999999)).status).toBe(404);
  });
});
