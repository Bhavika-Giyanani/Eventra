// Creates (or promotes) the admin account from ADMIN_EMAIL and ADMIN_PASSWORD in .env.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD)
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  const email = ADMIN_EMAIL.toLowerCase();
  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN" },
    create: {
      name: "Admin",
      email,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: "ADMIN",
    },
  });
  console.log(`Admin ready: ${email}`);
}

main().finally(() => prisma.$disconnect());
