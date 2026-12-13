const { HttpError } = require("../utils/errors");

const CATEGORIES = ["concert", "conference", "sports", "theatre", "other"];

const check = (condition, message) => {
  if (!condition) throw new HttpError(400, message);
};

const text = (value, field) => {
  check(
    typeof value === "string" && value.trim() !== "",
    `${field} is required`,
  );
  return value.trim();
};

const wholeNumber = (value, field, min = 1) => {
  check(
    Number.isSafeInteger(value) && value >= min,
    `${field} must be a whole number of at least ${min}`,
  );
  return value;
};

function credentials(body = {}) {
  return {
    email: text(body.email, "email").toLowerCase(),
    password: text(body.password, "password"),
  };
}

function registration(body = {}) {
  const data = { name: text(body.name, "name"), ...credentials(body) };
  check(/^\S+@\S+\.\S+$/.test(data.email), "email is invalid");
  check(data.password.length >= 8, "password must be at least 8 characters");
  return data;
}

/** Validates the descriptive fields shared by create and update. Seats are handled separately. */
function eventDetails(body = {}) {
  const dateTime = new Date(text(body.dateTime, "dateTime"));
  check(!Number.isNaN(dateTime.getTime()), "dateTime is invalid");
  check(
    CATEGORIES.includes(body.category),
    `category must be one of: ${CATEGORIES.join(", ")}`,
  );
  check(
    Number.isFinite(body.price) && body.price >= 0,
    "price must be a non-negative number",
  );
  return {
    code: text(body.code, "code"),
    name: text(body.name, "name"),
    venue: text(body.venue, "venue"),
    category: body.category,
    dateTime,
    priceCents: Math.round(body.price * 100),
  };
}

module.exports = {
  CATEGORIES,
  credentials,
  registration,
  eventDetails,
  wholeNumber,
};
