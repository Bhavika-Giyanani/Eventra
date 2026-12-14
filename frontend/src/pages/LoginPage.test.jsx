import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { loadSession } from "../api/client";
import { AuthProvider } from "../context/AuthProvider";

function renderAt(initialEntries = ["/login"]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

function mockFetchOnce(body, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("LoginPage", () => {
  it("validates required email and password before calling the API", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderAt(["/login"]);

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/email is required/i);

    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /password is required/i,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("logs in, persists the session, and navigates to /events", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({
          token: "jwt-token-abc",
          user: {
            id: 2,
            name: "Alice",
            email: "alice@example.com",
            role: "USER",
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => [],
      });
    vi.stubGlobal("fetch", fetchMock);

    renderAt(["/login"]);

    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "secret123");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /upcoming events/i }),
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "alice@example.com",
          password: "secret123",
        }),
      }),
    );
    expect(loadSession()).toEqual({
      token: "jwt-token-abc",
      user: { id: 2, name: "Alice", email: "alice@example.com", role: "USER" },
    });
  });

  it("shows server errors such as invalid credentials", async () => {
    const user = userEvent.setup();
    mockFetchOnce({ error: "Invalid email or password" }, 401);

    renderAt(["/login"]);

    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "wrong-pass");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password",
    );
    expect(loadSession()).toBeNull();
  });

  it("toggles password visibility and displays post-registration notice", async () => {
    const user = userEvent.setup();
    renderAt([
      {
        pathname: "/login",
        state: {
          registeredEmail: "new@example.com",
          notice: "Account created. Sign in to continue.",
        },
      },
    ]);

    expect(screen.getByRole("status")).toHaveTextContent(/account created/i);
    expect(screen.getByLabelText(/email/i)).toHaveValue("new@example.com");

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: /show/i }));
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("supports one-click evaluator login as Admin and redirects to Admin Overview", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({
          token: "admin-demo-jwt",
          user: {
            id: 1,
            name: "Eventra Admin",
            email: "admin@example.com",
            role: "ADMIN",
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => [],
      });
    vi.stubGlobal("fetch", fetchMock);

    renderAt(["/login"]);

    await user.click(screen.getByRole("button", { name: /sign in as admin/i }));

    expect(
      await screen.findByRole("heading", { name: /admin overview/i }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "admin@example.com",
          password: "Password123@",
        }),
      }),
    );
  });

  it("supports one-click evaluator login as User and redirects to Events", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => ({
          token: "user-demo-jwt",
          user: {
            id: 2,
            name: "Demo User",
            email: "user@example.com",
            role: "USER",
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => [],
      });
    vi.stubGlobal("fetch", fetchMock);

    renderAt(["/login"]);

    await user.click(screen.getByRole("button", { name: /sign in as user/i }));

    expect(
      await screen.findByRole("heading", { name: /upcoming events/i }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "user@example.com",
          password: "Password123@",
        }),
      }),
    );
  });
});
