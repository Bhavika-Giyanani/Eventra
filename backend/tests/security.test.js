const request = require("supertest");
const { Router } = require("express");
const { createApp } = require("../src/app");

// Stand-in login route: the password "right" succeeds, anything else is rejected.
const apiRouter = Router();
apiRouter.post("/auth/login", (req, res) =>
  req.body.password === "right"
    ? res.json({ token: "token" })
    : res.status(401).json({ error: "Invalid email or password" }),
);

const buildApi = (options) =>
  request(
    createApp({
      apiRouter,
      loginRateLimit: { limit: 3, windowMs: 60_000 },
      ...options,
    }),
  );

const login = (api, password, ip) => {
  const req = api
    .post("/api/auth/login")
    .send({ email: "a@example.com", password });
  return ip ? req.set("X-Forwarded-For", ip) : req;
};

describe("login rate limiting", () => {
  it("blocks further attempts after too many failed logins", async () => {
    const api = buildApi();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect((await login(api, "wrong")).status).toBe(401);
    }
    const res = await login(api, "wrong");
    expect(res.status).toBe(429);
    expect(res.body.error).toContain("Too many failed login attempts");
    expect(res.headers["retry-after"]).toBeDefined();
  });

  it("keeps blocking while limited, even with the right password", async () => {
    const api = buildApi();
    for (let attempt = 0; attempt < 3; attempt += 1) await login(api, "wrong");
    expect((await login(api, "right")).status).toBe(429);
  });

  it("does not count successful logins, so real users are never locked out", async () => {
    const api = buildApi();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect((await login(api, "right")).status).toBe(200);
    }
    expect((await login(api, "wrong")).status).toBe(401);
  });

  it("leaves other routes alone", async () => {
    const api = buildApi();
    for (let attempt = 0; attempt < 4; attempt += 1) await login(api, "wrong");
    expect((await api.get("/health")).status).toBe(200);
  });

  it("counts each client separately when behind a trusted proxy", async () => {
    const api = buildApi({ trustProxy: 1 });
    for (let attempt = 0; attempt < 3; attempt += 1)
      await login(api, "wrong", "1.1.1.1");

    expect((await login(api, "wrong", "1.1.1.1")).status).toBe(429);
    expect((await login(api, "wrong", "2.2.2.2")).status).toBe(401);
  });
});

describe("security headers", () => {
  it("sets protective headers and hides the framework", async () => {
    const res = await buildApi().get("/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["content-security-policy"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
