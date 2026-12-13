const { HttpError } = require("../utils/errors");

/** Translates known failures (including Prisma's) into HTTP errors. */
function toHttpError(error) {
  if (error instanceof HttpError) return error;
  if (error.type === "entity.parse.failed")
    return new HttpError(400, "Request body is not valid JSON");
  if (error.code === "P2002")
    return new HttpError(409, "A record with this value already exists");
  if (error.code === "P2025") return new HttpError(404, "Record not found");
  return new HttpError(500, "Internal server error");
}

// Express recognises error handlers by their four arguments, so `next` must stay.
// eslint-disable-next-line no-unused-vars
module.exports = (error, req, res, next) => {
  const httpError = toHttpError(error);
  if (httpError.status === 500) console.error(error);
  res.status(httpError.status).json({ error: httpError.message });
};
