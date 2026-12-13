module.exports = {
  openapi: "3.0.3",
  info: { title: "Eventra", version: "1.0.0" },
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: { 200: { description: "API is up" } },
      },
    },
  },
};
