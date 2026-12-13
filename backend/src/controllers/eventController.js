const eventService = require("../services/eventService");
const bookingService = require("../services/bookingService");

exports.list = async (req, res) => res.json(await eventService.search({}));
exports.search = async (req, res) =>
  res.json(await eventService.search(req.query));
exports.create = async (req, res) =>
  res.status(201).json(await eventService.create(req.body));
exports.update = async (req, res) =>
  res.json(await eventService.update(Number(req.params.id), req.body));
exports.remove = async (req, res) => {
  await eventService.remove(Number(req.params.id));
  res.status(204).end();
};
exports.addSeats = async (req, res) =>
  res.json(await eventService.addSeats(Number(req.params.id), req.body.seats));
exports.book = async (req, res) =>
  res
    .status(201)
    .json(
      await bookingService.book(
        req.user.id,
        Number(req.params.id),
        req.body.tickets,
      ),
    );
