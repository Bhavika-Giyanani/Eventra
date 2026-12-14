require("dotenv").config();
const path = require("path");
const { createApp } = require("./app");
const prisma = require("./config/prisma");

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set in .env");

const port = process.env.PORT || 4000; // Render provides PORT
const app = createApp({
  apiRouter: require("./routes"),
  staticDir: path.resolve(__dirname, "../../frontend/dist"),
  corsOrigin: process.env.CLIENT_ORIGIN || true, // set to the frontend URL in production
  trustProxy: Number(process.env.TRUST_PROXY) || false, // set TRUST_PROXY=1 on Render
});

const server = app.listen(port, () =>
  console.log(`API running on port ${port}, docs at /api/docs`),
);

/** Finish in-flight requests and close the database connection on shutdown. */
const shutdown = () =>
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
