const { prisma } = require("./db");

const FUTURE = "2099-01-01T18:00:00.000Z";
const PAST = "2000-01-01T18:00:00.000Z";

/** Inserts an event directly, so tests can set up past or deleted events the API would not allow. */
const insertEvent = ({ price = 500, dateTime = FUTURE, ...rest } = {}) =>
  prisma.event.create({
    data: {
      code: "EVT",
      name: "Event",
      venue: "Venue",
      category: "concert",
      seats: 10,
      ...rest,
      dateTime: new Date(dateTime),
      priceCents: Math.round(price * 100),
    },
  });

module.exports = { FUTURE, PAST, insertEvent };
