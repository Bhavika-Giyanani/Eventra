const jwt = require("jsonwebtoken");
const { prisma } = require("./db");

/** Inserts a user directly and returns it with a valid token, skipping the login round trip. */
async function createUser(
  role = "USER",
  email = `${role.toLowerCase()}@example.com`,
) {
  const user = await prisma.user.create({
    data: { name: role, email, passwordHash: "not-used", role },
  });
  return {
    user,
    token: jwt.sign({ id: user.id, role }, process.env.JWT_SECRET),
  };
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { createUser, bearer };
