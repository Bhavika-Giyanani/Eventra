const bookingService = require("../services/bookingService");

exports.mine = async (req, res) =>
  res.json(await bookingService.listForUser(req.user.id));
exports.cancel = async (req, res) =>
  res.json(await bookingService.cancel(req.user.id, Number(req.params.id)));
