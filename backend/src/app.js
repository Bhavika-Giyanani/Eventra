const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const errorHandler = require("./middleware/errorHandler");
const { HttpError } = require("./utils/errors");

/**
 * Builds the Express app without starting it, so tests can use it directly.
 * The API router is injected, keeping the app testable without a database.
 */
function createApp({ apiRouter, corsOrigin = true } = {}) {
  const app = express();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));
  if (apiRouter) app.use("/api", apiRouter);

  app.use((req, res, next) =>
    next(
      new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`),
    ),
  );
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
