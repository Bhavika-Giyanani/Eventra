import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { saveSession } from "../api/client";
import { AuthProvider } from "../context/AuthProvider";
import { AdminOverviewPage } from "./AdminOverviewPage";

const sampleEvents = [
  {
    id: 1,
    code: "CNRT-201",
    name: "Symphony Live",
    venue: "Mumbai Arena",
    category: "concert",
    dateTime: "2099-06-15T19:00:00.000Z",
    price: 2000,
    seats: 50,
  },
  {
    id: 2,
    code: "CNRT-209",
    name: "Midnight Jazz",
    venue: "Gurugram Club",
    category: "concert",
    dateTime: "2099-06-10T20:00:00.000Z",
    price: 1000,
    seats: 0,
  },
  {
    id: 3,
    code: "THTR-305",
    name: "Classic Play",
    venue: "NCPA Theatre",
    category: "theatre",
    dateTime: "2099-06-20T19:00:00.000Z",
    price: 1500,
    seats: 10,
  },
];

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
  };
}

function renderOverview() {
  saveSession({
    token: "admin-jwt",
    user: { id: 1, name: "Admin", email: "admin@example.com", role: "ADMIN" },
  });
  return render(
    <MemoryRouter>
      <AuthProvider>
        <AdminOverviewPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("AdminOverviewPage", () => {
  it("computes inventory metrics, alerts, and category breakdown from events", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(sampleEvents)),
    );

    renderOverview();

    expect(
      await screen.findByRole("heading", { name: /admin overview/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("₹1,15,000")).toBeInTheDocument();
    expect(screen.getByText(/^sold out$/i)).toBeInTheDocument();
    expect(screen.getByText(/10 seats left/i)).toBeInTheDocument();
    expect(screen.getByText("Concert")).toBeInTheDocument();
    expect(screen.getByText("Theatre")).toBeInTheDocument();
  });

  it("supports quick +25 seat restock directly from inventory alerts", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([sampleEvents[1]]))
      .mockResolvedValueOnce(jsonResponse({ ...sampleEvents[1], seats: 25 }));
    vi.stubGlobal("fetch", fetchMock);

    renderOverview();
    expect(await screen.findByText(/^sold out$/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /\+25 seats/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/events/2/add-seats",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ seats: 25 }),
        }),
      );
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /added 25 seats to "midnight jazz"/i,
    );
    expect(
      screen.getByText(/all upcoming events have healthy seat capacity/i),
    ).toBeInTheDocument();
  });
});
