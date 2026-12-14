const SwaggerParser = require("@apidevtools/swagger-parser");
const request = require("supertest");
const { createApp } = require("../src/app");
const spec = require("../src/docs/openapi");

const PUBLIC = [
  "GET /health",
  "POST /api/auth/register",
  "POST /api/auth/login",
  "POST /api/auth/logout",
];
const ADMIN = [
  "POST /api/events",
  "PUT /api/events/{id}",
  "DELETE /api/events/{id}",
  "POST /api/events/{id}/add-seats",
];
const OTHER = [
  "GET /api/auth/me",
  "GET /api/events",
  "GET /api/events/search",
  "POST /api/events/{id}/book",
  "GET /api/bookings/me",
  "POST /api/bookings/{id}/cancel",
];
const operation = (endpoint) => {
  const [method, path] = endpoint.split(" ");
  return spec.paths[path]?.[method.toLowerCase()];
};

describe("OpenAPI document", () => {
  it("is valid OpenAPI 3", async () => {
    // validate() resolves references in place, so give it a copy.
    await expect(
      SwaggerParser.validate(structuredClone(spec)),
    ).resolves.toBeDefined();
  });

  it.each([...PUBLIC, ...ADMIN, ...OTHER])("documents %s", (endpoint) => {
    const op = operation(endpoint);
    expect(op).toBeDefined();
    expect(op.summary).toBeTruthy();
    expect(Object.keys(op.responses).length).toBeGreaterThan(0);
  });

  it.each(PUBLIC)("marks %s as public", (endpoint) => {
    expect(operation(endpoint).security).toEqual([]);
  });

  it.each([...ADMIN, ...OTHER])(
    "requires a token for %s and documents 401",
    (endpoint) => {
      const op = operation(endpoint);
      expect(op.security).toBeUndefined(); // inherits the global bearer requirement
      expect(op.responses[401]).toBeDefined();
    },
  );

  it.each(ADMIN)("documents 403 for %s", (endpoint) => {
    expect(operation(endpoint).responses[403]).toBeDefined();
  });

  it("is served by the app at /api/docs", async () => {
    const res = await request(createApp()).get("/api/docs/");
    expect(res.status).toBe(200);
  });
});
