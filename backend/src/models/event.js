const hasStarted = (event, now = new Date()) => new Date(event.dateTime) <= now;
const hasEnoughSeats = (event, tickets) => tickets <= event.seats;
const toDto = ({ priceCents, deletedAt, ...rest }) => ({ ...rest, price: priceCents / 100 });

module.exports = { hasStarted, hasEnoughSeats, toDto };