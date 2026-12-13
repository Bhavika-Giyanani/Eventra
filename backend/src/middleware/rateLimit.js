const { rateLimit } = require("express-rate-limit");
const { HttpError } = require("../utils/errors");

const DEFAULTS = { windowMs: 15 * 60 * 1000, limit: 10 };

/**
 * Limits failed login attempts per client to slow down password guessing.
 * Successful logins are not counted, so real users are never locked out.
 */
function createLoginLimiter(options = {}) {
  return rateLimit({
    ...DEFAULTS,
    ...options,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (req, res, next) =>
      next(
        new HttpError(429, "Too many failed login attempts. Try again later"),
      ),
  });
}

module.exports = { createLoginLimiter };
