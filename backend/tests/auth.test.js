const request = require("supertest");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const { prisma, resetDb } = require("./helpers/db");

const api = request(createApp({ apiRouter: require("../src/routes") }));
const alice = {
  name: "Alice",
  email: "alice@example.com",
  password: "secret123",
};

const register = (body = alice) => api.post("/api/auth/register").send(body);
const login = (body = alice) => api.post("/api/auth/login").send(body);

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("POST /api/auth/register", () => {
  it("creates a user without exposing the password hash", async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });
    expect(res.body).not.toHaveProperty("passwordHash");
  });

  it("stores a hashed password, not the plain one", async () => {
    await register();
    const stored = await prisma.user.findUnique({
      where: { email: alice.email },
    });
    expect(stored.passwordHash).not.toBe(alice.password);
  });

  it("ignores an attempt to register as admin", async () => {
    const res = await register({ ...alice, role: "ADMIN" });
    expect(res.body.role).toBe("USER");
  });

  it("rejects a duplicate email, ignoring letter case", async () => {
    await register();
    const res = await register({ ...alice, email: "ALICE@example.com" });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Email is already registered");
  });

  it.each([
    [{ name: "" }, "name is required"],
    [{ email: "bad" }, "email is invalid"],
    [{ password: "short" }, "password must be at least 8 characters"],
  ])("rejects invalid input %j", async (change, message) => {
    const res = await register({ ...alice, ...change });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(message);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(register);

  it("sets an HttpOnly cookie and returns the public user", async () => {
    const res = await login({
      email: "Alice@Example.com",
      password: alice.password,
    });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: alice.email, role: "USER" });
    expect(res.body).not.toHaveProperty("token");
    const cookie = res.headers["set-cookie"]?.[0];
    expect(cookie).toContain("eventra_token=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
  });

  it("returns the current user and clears the cookie on logout", async () => {
    await login();
    const loginRes = await login();
    const cookie = loginRes.headers["set-cookie"][0].split(";")[0];

    const me = await api
      .get("/api/auth/me")
      .set("Cookie", cookie);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(alice.email);

    const logout = await api
      .post("/api/auth/logout")
      .set("Cookie", cookie);
    expect(logout.status).toBe(204);
    expect(logout.headers["set-cookie"][0]).toContain("eventra_token=");
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    const wrongPassword = await login({ ...alice, password: "wrong-password" });
    const unknownEmail = await login({
      email: "nobody@example.com",
      password: alice.password,
    });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it("requires both fields", async () => {
    expect((await login({ email: alice.email })).status).toBe(400);
  });
});

describe("route protection", () => {
  const tokenFor = async (role) => {
    const { id } = (await register()).body;
    return jwt.sign({ id, role }, process.env.JWT_SECRET);
  };

  it("rejects requests without a valid token", async () => {
    expect((await api.get("/api/events")).status).toBe(401);
    expect(
      (await api.get("/api/events").set("Authorization", "Bearer garbage"))
        .status,
    ).toBe(401);
  });

  it("lets a logged-in user list events", async () => {
    const res = await api
      .get("/api/events")
      .set("Authorization", `Bearer ${await tokenFor("USER")}`);
    expect(res.status).toBe(200);
  });

  it("blocks normal users from admin endpoints", async () => {
    const res = await api
      .post("/api/events")
      .set("Authorization", `Bearer ${await tokenFor("USER")}`)
      .send({});
    expect(res.status).toBe(403);
  });
});
