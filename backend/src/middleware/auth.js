const jwt = require("jsonwebtoken");
const { HttpError } = require("../utils/errors");

/** Verifies the Bearer token and exposes { id, role } as req.user. */
function authenticate(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, role };
    next();
  } catch {
    next(new HttpError(401, "Authentication required"));
  }
}

function requireAdmin(req, res, next) {
  next(
    req.user.role === "ADMIN"
      ? undefined
      : new HttpError(403, "Admin access required"),
  );
}

module.exports = { authenticate, requireAdmin };
