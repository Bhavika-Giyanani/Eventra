import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { saveSession } from "../api/client";
import { AuthProvider } from "../context/AuthProvider";
import { BookingsPage } from "./BookingsPage";

const sampleBookings = [
  {
    id: 10,
    userId: 1,
    eventId: 1,
    tickets: 2,
    totalPrice: 1000,
    status: "CONFIRMED",
    bookedAt: "2026-12-13T10:00:00.000Z",
    eventName: "Rock Night Live",
    venue: "Grand Arena",
    eventDateTime: "2099-06-15T18:00:00.000Z",
  },
  {
    id: 11,
    userId: 1,
    eventId: 2,
    tickets: 1,
    totalPrice: 450,
    status: "CANCELLED",
    bookedAt: "2026-12-12T10:00:00.000Z",
    eventName: "Design Makers Showcase",
    venue: "Art District",
    eventDateTime: "2099-08-01T11:00:00.000Z",
  },
  {
    id: 12,
    userId: 1,
    eventId: 3,
    tickets: 2,
    totalPrice: 600,
    status: "CONFIRMED",
    bookedAt: "2020-01-01T08:00:00.000Z",
    eventName: "Past Match",
    venue: "Old Stadium",
    eventDateTime: "2020-01-01T10:00:00.000Z",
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

function renderBookings() {
  saveSession({
    token: "user-jwt",
    user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
  });
  return render(
    <MemoryRouter>
      <AuthProvider>
        <BookingsPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("BookingsPage", () => {
  it("shows Cancel button only for confirmed upcoming bookings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(sampleBookings)),
    );

    renderBookings();

    expect(await screen.findByText("Rock Night Live")).toBeInTheDocument();
    expect(screen.getByText("Design Makers Showcase")).toBeInTheDocument();
    expect(screen.getByText("Past Match")).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole("button", {
      name: /cancel booking/i,
    });
    expect(cancelButtons).toHaveLength(1);
  });

  it("cancels a booking via two-step confirmation and updates status", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([sampleBookings[0]]))
      .mockResolvedValueOnce(
        jsonResponse({ ...sampleBookings[0], status: "CANCELLED" }),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderBookings();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /cancel booking/i }));
    await user.click(screen.getByRole("button", { name: /confirm cancel/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/bookings/10/cancel",
        expect.objectContaining({ method: "POST" }),
      );
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /2 seats have been returned/i,
    );
    expect(
      screen.queryByRole("button", { name: /cancel booking/i }),
    ).not.toBeInTheDocument();
  });

  it("filters bookings by status and shows empty state when none exist", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(jsonResponse(sampleBookings)),
    );

    renderBookings();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /^cancelled$/i }));
    expect(screen.getByText("Design Makers Showcase")).toBeInTheDocument();
    expect(screen.queryByText("Rock Night Live")).not.toBeInTheDocument();
  });

  it("renders an empty state with a link to browse events", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse([])));
    renderBookings();

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore upcoming events/i }),
    ).toHaveAttribute("href", "/events");
  });
});
