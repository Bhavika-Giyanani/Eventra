const { hasStarted } = require("./event");

const totalCents = (priceCents, tickets) => priceCents * tickets;
const isCancellable = (booking, event, now = new Date()) =>
  booking.status === "CONFIRMED" && !hasStarted(event, now);

const toDto = ({ totalCents, event, ...rest }) => ({
  ...rest,
  totalPrice: totalCents / 100,
  ...(event && {
    eventName: event.name,
    venue: event.venue,
    eventDateTime: event.dateTime,
  }),
});

module.exports = { totalCents, isCancellable, toDto };
