import { describe, expect, it, vi } from "vitest";
import {
  ApiError,
  authApi,
  eventsApi,
  loadSession,
  request,
  saveSession,
  setUnauthorizedHandler,
} from "./client";

function mockJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
  };
}

describe("API client", () => {
  it("includes cookies on authenticated requests", async () => {
    saveSession({
      token: "jwt-123",
      user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
    });
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    await eventsApi.list();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Accept: "application/json",
        }),
        credentials: "include",
      }),
    );
  });

  it("omits Authorization header on unauthenticated auth endpoints", async () => {
    saveSession({
      token: "stale-token",
      user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockJsonResponse({ token: "fresh", user: { id: 1 } }));
    vi.stubGlobal("fetch", fetchMock);

    await authApi.login({ email: "alice@example.com", password: "secret123" });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBeUndefined();
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("returns null for 204 No Content responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    const result = await eventsApi.remove(7);
    expect(result).toBeNull();
  });

  it("raises ApiError with status and backend error message on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          mockJsonResponse({ error: "Email is already registered" }, 409),
        ),
    );

    await expect(
      authApi.register({
        name: "Alice",
        email: "alice@example.com",
        password: "secret123",
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 409,
      message: "Email is already registered",
    });
  });

  it("clears the stored session and triggers the unauthorized handler on 401", async () => {
    saveSession({
      token: "expired-token",
      user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
    });
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          mockJsonResponse({ error: "Authentication required" }, 401),
        ),
    );

    await expect(request("/api/events")).rejects.toBeInstanceOf(ApiError);
    expect(loadSession()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    setUnauthorizedHandler(null);
  });

  it("omits blank search filters when building /api/events/search query", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    await eventsApi.search({
      name: "Rock",
      venue: "   ",
      category: "concert",
      minPrice: "",
      maxPrice: "500",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events/search?name=Rock&category=concert&maxPrice=500",
      expect.any(Object),
    );
  });
});
