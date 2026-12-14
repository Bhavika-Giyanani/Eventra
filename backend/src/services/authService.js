const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { HttpError } = require("../utils/errors");
const { toPublic } = require("../models/user");
const validate = require("../validators");

exports.register = async (body, role = "USER") => {
  const { name, email, password } = validate.registration(body);
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new HttpError(409, "Email is already registered");
  }
  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), role },
  });
  return toPublic(user);
};

exports.login = async (body) => {
  const { email, password } = validate.credentials(body);
  const user = await prisma.user.findUnique({ where: { email } });
  // The same message for both failures avoids revealing which emails exist.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Invalid email or password");
  }
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" },
  );
  return { token, user: toPublic(user) };
};

exports.me = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(401, "Authentication required");
  return toPublic(user);
};
