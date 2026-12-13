require("dotenv").config({ quiet: true });

if (process.env.NODE_ENV === "production") {
  throw new Error(
    "Tests delete all rows and must never run with NODE_ENV=production",
  );
}
if (!process.env.JWT_SECRET)
  throw new Error("JWT_SECRET is not set in backend/.env");
