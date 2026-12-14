// Idempotently seeds demo admin/user accounts and sample upcoming events into PostgreSQL.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");
const { DEMO_ACCOUNTS, buildSeedEvents } = require("./seedData");

async function main() {
  for (const account of DEMO_ACCOUNTS) {
    const email = account.email.toLowerCase();
    const passwordHash = await bcrypt.hash(account.password, 10);
    await prisma.user.upsert({
      where: { email },
      update: { name: account.name, role: account.role, passwordHash },
      create: {
        name: account.name,
        email,
        passwordHash,
        role: account.role,
      },
    });
    console.log(`Account ready (${account.role}): ${email}`);
  }

  for (const event of buildSeedEvents()) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime,
        priceCents: event.priceCents,
        deletedAt: null,
      },
      create: event,
    });
  }
  console.log(`Seeded ${buildSeedEvents().length} upcoming events.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
