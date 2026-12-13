const prisma = require("../config/prisma");
const { HttpError } = require("../utils/errors");
const { hasStarted, toDto } = require("../models/event");
const validate = require("../validators");

const isDateOnly = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

function parseDate(value, field, endOfDay = false) {
  const date = new Date(
    endOfDay && isDateOnly(value) ? `${value}T23:59:59.999Z` : value,
  );
  if (Number.isNaN(date.getTime()))
    throw new HttpError(400, `${field} is not a valid date`);
  return date;
}

function parsePriceCents(value, field) {
  if (value === undefined || value === "") return undefined;
  if (Number.isNaN(Number(value)))
    throw new HttpError(400, `${field} must be a number`);
  return Math.round(Number(value) * 100);
}

/** Turns the search query string into a Prisma filter. Only upcoming, undeleted events match. */
function buildWhere({ name, venue, category, from, to, minPrice, maxPrice }) {
  const dateTime = { gt: new Date() };
  if (from) dateTime.gte = parseDate(from, "from");
  if (to) dateTime.lte = parseDate(to, "to", true);

  const priceCents = {};
  const min = parsePriceCents(minPrice, "minPrice");
  const max = parsePriceCents(maxPrice, "maxPrice");
  if (min !== undefined) priceCents.gte = min;
  if (max !== undefined) priceCents.lte = max;

  return {
    deletedAt: null,
    dateTime,
    ...(name && { name: { contains: name, mode: "insensitive" } }),
    ...(venue && { venue: { contains: venue, mode: "insensitive" } }),
    ...(category && { category: { equals: category, mode: "insensitive" } }),
    ...(Object.keys(priceCents).length && { priceCents }),
  };
}

async function findOrFail(id, db = prisma) {
  const event = await db.event.findFirst({ where: { id, deletedAt: null } });
  if (!event) throw new HttpError(404, "Event not found");
  return event;
}

/** Event codes are unique, so a clash surfaces as a clear 409. */
async function rejectDuplicateCode(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code === "P2002")
      throw new HttpError(409, "Event code already exists");
    throw error;
  }
}

exports.search = async (query = {}) => {
  const events = await prisma.event.findMany({
    where: buildWhere(query),
    orderBy: { dateTime: "asc" },
  });
  return events.map(toDto);
};

exports.create = async (body) => {
  const data = {
    ...validate.eventDetails(body),
    seats: validate.wholeNumber(body?.seats, "seats", 0),
  };
  return toDto(await rejectDuplicateCode(() => prisma.event.create({ data })));
};

/** Seats are not editable here, so an edit can never overwrite concurrent bookings. */
exports.update = async (id, body) => {
  const data = validate.eventDetails(body);
  await findOrFail(id);
  return toDto(
    await rejectDuplicateCode(() =>
      prisma.event.update({ where: { id }, data }),
    ),
  );
};

exports.addSeats = async (id, seats) => {
  validate.wholeNumber(seats, "seats");
  await findOrFail(id);
  return toDto(
    await prisma.event.update({
      where: { id },
      data: { seats: { increment: seats } },
    }),
  );
};

/** Soft delete keeps booking history; bookings for events not yet started are cancelled. */
exports.remove = async (id) => {
  const event = await findOrFail(id);
  await prisma.$transaction([
    ...(hasStarted(event)
      ? []
      : [
          prisma.booking.updateMany({
            where: { eventId: id, status: "CONFIRMED" },
            data: { status: "CANCELLED" },
          }),
        ]),
    prisma.event.update({ where: { id }, data: { deletedAt: new Date() } }),
  ]);
};

exports.findOrFail = findOrFail;
