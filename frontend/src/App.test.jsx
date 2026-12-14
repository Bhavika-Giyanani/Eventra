import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "./App";
import { loadSession, saveSession } from "./api/client";
import { AuthProvider } from "./context/AuthProvider";

function renderApp(initialRoute = "/") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

const normalSession = {
  token: "user-jwt",
  user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
};

const adminSession = {
  token: "admin-jwt",
  user: { id: 9, name: "Admin", email: "admin@example.com", role: "ADMIN" },
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => [],
    }),
  );
});

describe("App routing and role guards", () => {
  it("redirects unauthenticated visitors from protected routes to /login", async () => {
    renderApp("/events");
    expect(
      await screen.findByRole("heading", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it("redirects authenticated users away from /login to /events", async () => {
    saveSession(normalSession);
    renderApp("/login");
    expect(
      await screen.findByRole("heading", { name: /upcoming events/i }),
    ).toBeInTheDocument();
  });

  it("hides the Admin link and blocks /admin for normal users", async () => {
    saveSession(normalSession);
    renderApp("/admin");

    expect(
      await screen.findByRole("heading", { name: /upcoming events/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /^admin$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /my bookings/i }),
    ).toBeInTheDocument();
  });

  it("shows Overview and Admin links for admins and hides My Bookings", async () => {
    saveSession(adminSession);
    renderApp("/admin");

    expect(
      await screen.findByRole("heading", { name: /event management/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /^overview$/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^admin$/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /my bookings/i }),
    ).not.toBeInTheDocument();
  });

  it("redirects admins visiting /bookings to /admin/overview", async () => {
    saveSession(adminSession);
    renderApp("/bookings");

    expect(
      await screen.findByRole("heading", { name: /admin overview/i }),
    ).toBeInTheDocument();
  });

  it("clears the stored session and navigates to /login on sign out", async () => {
    const user = userEvent.setup();
    saveSession(normalSession);
    renderApp("/events");

    await screen.findByRole("heading", { name: /upcoming events/i });
    await user.click(screen.getByRole("button", { name: /sign out/i }));

    expect(
      await screen.findByRole("heading", { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(loadSession()).toBeNull();
  });
});
