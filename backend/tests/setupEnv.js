const fs = require("fs");
const dotenv = require("dotenv");

const test = dotenv.config({ path: ".env.test", quiet: true }).parsed;
if (!test?.DATABASE_URL || !test?.JWT_SECRET) {
  throw new Error(
    "Create backend/.env.test with DATABASE_URL, DIRECT_URL and JWT_SECRET for a test database",
  );
}

// Safety net: API tests delete every row, so refuse to run against the real database.
const real = fs.existsSync(".env") ? dotenv.parse(fs.readFileSync(".env")) : {};
if (
  real.DATABASE_URL === test.DATABASE_URL ||
  real.DIRECT_URL === test.DIRECT_URL
) {
  throw new Error(
    ".env.test points at the same database as .env. Use a separate test database",
  );
}
