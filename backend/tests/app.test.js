const request = require("supertest");
const { Router } = require("express");
const { createApp } = require("../src/app");
const { HttpError } = require("../src/utils/errors");

// A stand-in API router lets us exercise the app's error handling without a database.
const apiRouter = Router();
apiRouter.post("/echo", (req, res) => res.json(req.body));
apiRouter.get("/conflict", () => {
  throw new HttpError(409, "Event code already exists");
});
apiRouter.get("/async-failure", async () => {
  throw new HttpError(403, "Admin access required");
});
apiRouter.get("/prisma-unique", () => {
  throw Object.assign(new Error("db detail"), { code: "P2002" });
});
apiRouter.get("/crash", () => {
  throw new Error("secret database detail");
});

const api = request(createApp({ apiRouter }));

describe("app", () => {
  it("reports health", async () => {
    const res = await api.get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("serves Swagger UI", async () => {
    const res = await api.get("/api/docs/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("swagger-ui");
  });

  it("parses JSON bodies", async () => {
    const res = await api.post("/api/echo").send({ tickets: 2 });
    expect(res.body).toEqual({ tickets: 2 });
  });

  it("allows cross-origin requests", async () => {
    const res = await api.get("/health").set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBeDefined();
  });
});

describe("error handling", () => {
  let consoleError;
  beforeEach(() => {
    consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => consoleError.mockRestore());

  it("returns 404 JSON for unknown routes", async () => {
    const res = await api.get("/nope");
    expect(res.status).toBe(404);
    expect(res.body.error).toContain("/nope");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await api
      .post("/api/echo")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it.each([
    ["/api/conflict", 409, "Event code already exists"],
    ["/api/async-failure", 403, "Admin access required"],
    ["/api/prisma-unique", 409, "A record with this value already exists"],
  ])("maps %s to %i", async (path, status, message) => {
    const res = await api.get(path);
    expect(res.status).toBe(status);
    expect(res.body).toEqual({ error: message });
  });

  it("hides internal details of unexpected errors", async () => {
    const res = await api.get("/api/crash");
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Internal server error" });
    expect(consoleError).toHaveBeenCalled();
  });
});
