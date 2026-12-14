const prisma = require("../config/prisma");
const { HttpError } = require("../utils/errors");
const { hasStarted, hasEnoughSeats } = require("../models/event");
const { totalCents, isCancellable, toDto } = require("../models/booking");
const { findOrFail } = require("./eventService");
const validate = require("../validators");

/** Seat decrement and booking insert succeed or fail together. */
exports.book = async (userId, eventId, tickets) => {
  validate.wholeNumber(tickets, "tickets");
  return prisma.$transaction(async (tx) => {
    const event = await findOrFail(eventId, tx);
    if (hasStarted(event))
      throw new HttpError(409, "This event has already started");
    if (!hasEnoughSeats(event, tickets))
      throw new HttpError(400, `Only ${event.seats} seats are available`);

    // The seats condition inside the UPDATE stops two people taking the last seat.
    const { count } = await tx.event.updateMany({
      where: { id: eventId, seats: { gte: tickets } },
      data: { seats: { decrement: tickets } },
    });
    if (count === 0)
      throw new HttpError(409, "Seats were just taken, please try again");

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalCents: totalCents(event.priceCents, tickets),
      },
      include: { event: true },
    });
    return toDto(booking);
  }, { timeout: 15_000 });
};

exports.listForUser = async (userId) => {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { id: "desc" },
  });
  return bookings.map(toDto);
};

exports.cancel = async (userId, bookingId) =>
  prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
    if (!booking) throw new HttpError(404, "Booking not found");
    if (booking.userId !== userId)
      throw new HttpError(403, "You can only cancel your own bookings");
    if (booking.status === "CANCELLED")
      throw new HttpError(409, "Booking is already cancelled");
    if (!isCancellable(booking, booking.event))
      throw new HttpError(409, "The event has already started");

    // Only one concurrent cancel can flip the status, so seats are returned once.
    const { count } = await tx.booking.updateMany({
      where: { id: bookingId, status: "CONFIRMED" },
      data: { status: "CANCELLED" },
    });
    if (count === 0) throw new HttpError(409, "Booking is already cancelled");
    await tx.event.update({
      where: { id: booking.eventId },
      data: { seats: { increment: booking.tickets } },
    });
    return toDto({ ...booking, status: "CANCELLED" });
  });
