const jwt = require("jsonwebtoken");
const { HttpError } = require("../utils/errors");

/** Verifies the HttpOnly cookie or an API Bearer token and exposes { id, role }. */
function authenticate(req, res, next) {
  const cookieHeader = req.headers.cookie || "";
  const cookieMatch = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("eventra_token="));
  const cookieToken = cookieMatch
    ? decodeURIComponent(cookieMatch.slice("eventra_token=".length))
    : null;
  const bearerToken = (req.headers.authorization || "").replace(/^Bearer\s+/, "");
  const token = cookieToken || bearerToken;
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
