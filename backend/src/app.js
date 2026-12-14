const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const errorHandler = require("./middleware/errorHandler");
const { createLoginLimiter } = require("./middleware/rateLimit");
const { HttpError } = require("./utils/errors");

/**
 * Builds the Express app without starting it, so tests can use it directly.
 * The API router is injected, keeping the app testable without a database.
 */
function createApp({
  apiRouter,
  corsOrigin = true,
  staticDir,
  loginRateLimit,
  trustProxy = false,
} = {}) {
  const app = express();

  // Behind a proxy such as Render, trust its X-Forwarded-For so each client gets its own rate limit.
  app.set("trust proxy", trustProxy);
  app.use(helmet());
  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json());

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));
  app.use("/api/auth/login", createLoginLimiter(loginRateLimit));
  if (apiRouter) app.use("/api", apiRouter);

  if (staticDir) {
    app.use(express.static(staticDir));
    // Any other GET goes to the React app, so refreshing /bookings works.
    app.get(/^\/(?!api(\/|$)|health$).*/, (req, res) =>
      res.sendFile(path.join(staticDir, "index.html")),
    );
  }

  app.use((req, res, next) =>
    next(
      new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`),
    ),
  );
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
