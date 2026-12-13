const validate = require("../src/validators");

const validEvent = {
  code: " RCK1 ",
  name: "Rock Night",
  venue: "Arena",
  category: "concert",
  dateTime: "2099-01-01T18:00:00Z",
  price: 499.5,
};
const rejects = (fn, message) =>
  expect(fn).toThrow(expect.objectContaining({ status: 400, message }));

describe("wholeNumber", () => {
  it("accepts whole numbers at or above the minimum", () => {
    expect(validate.wholeNumber(3, "tickets")).toBe(3);
    expect(validate.wholeNumber(0, "seats", 0)).toBe(0);
  });
  it.each([0, -1, 1.5, "2", null, undefined, NaN, Infinity])(
    "rejects %p",
    (value) => {
      rejects(
        () => validate.wholeNumber(value, "tickets"),
        "tickets must be a whole number of at least 1",
      );
    },
  );
});

describe("credentials", () => {
  it("trims and lowercases the email", () => {
    expect(
      validate.credentials({ email: " Alice@X.com ", password: "secret123" }),
    ).toEqual({ email: "alice@x.com", password: "secret123" });
  });
  it("requires both fields", () => {
    rejects(() => validate.credentials({ password: "x" }), "email is required");
    rejects(
      () => validate.credentials({ email: "a@x.com" }),
      "password is required",
    );
    rejects(() => validate.credentials(), "email is required");
  });
});

describe("registration", () => {
  const valid = {
    name: " Alice ",
    email: "alice@x.com",
    password: "secret123",
  };

  it("returns cleaned data", () => {
    expect(validate.registration(valid)).toEqual({
      name: "Alice",
      email: "alice@x.com",
      password: "secret123",
    });
  });
  it("rejects invalid input", () => {
    rejects(
      () => validate.registration({ ...valid, name: "  " }),
      "name is required",
    );
    rejects(
      () => validate.registration({ ...valid, email: "not-an-email" }),
      "email is invalid",
    );
    rejects(
      () => validate.registration({ ...valid, password: "short" }),
      "password must be at least 8 characters",
    );
  });
});

describe("eventDetails", () => {
  it("cleans fields and converts price to cents and dateTime to a Date", () => {
    const details = validate.eventDetails(validEvent);
    expect(details).toMatchObject({
      code: "RCK1",
      priceCents: 49950,
      category: "concert",
    });
    expect(details.dateTime).toEqual(new Date("2099-01-01T18:00:00Z"));
  });
  it.each([
    [{ code: "" }, "code is required"],
    [{ name: undefined }, "name is required"],
    [{ venue: 5 }, "venue is required"],
    [{ dateTime: "someday" }, "dateTime is invalid"],
    [
      { category: "party" },
      "category must be one of: concert, conference, sports, theatre, other",
    ],
    [{ price: -1 }, "price must be a non-negative number"],
    [{ price: "10" }, "price must be a non-negative number"],
  ])("rejects %j", (change, message) => {
    rejects(() => validate.eventDetails({ ...validEvent, ...change }), message);
  });
  it("allows a free event", () => {
    expect(validate.eventDetails({ ...validEvent, price: 0 }).priceCents).toBe(
      0,
    );
  });
});
