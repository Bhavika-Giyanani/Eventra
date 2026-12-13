const prisma = require("../../src/config/prisma");

/** Empties all tables (children first) so every test starts from a clean slate. */
const resetDb = () =>
  prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Booking", "Event", "User" RESTART IDENTITY CASCADE',
  );
prisma.$transaction([
  prisma.booking.deleteMany(),
  prisma.event.deleteMany(),
  prisma.user.deleteMany(),
]);

module.exports = { prisma, resetDb };
