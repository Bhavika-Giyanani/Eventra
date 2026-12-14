const authService = require('../services/authService');

exports.register = async (req, res) => res.status(201).json(await authService.register(req.body));
exports.login = async (req, res) => {
  const { token, user } = await authService.login(req.body);
  res.cookie("eventra_token", token, {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" ||
      req.secure ||
      req.headers["x-forwarded-proto"] === "https",
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1000,
    path: "/",
  });
  res.json({ user });
};
exports.me = async (req, res) => {
  res.json({ user: await authService.me(req.user.id) });
};
exports.logout = async (req, res) => {
  res.clearCookie("eventra_token", {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" ||
      req.secure ||
      req.headers["x-forwarded-proto"] === "https",
    sameSite: "lax",
    path: "/",
  });
  res.status(204).send();
};