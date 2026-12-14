import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { saveSession } from "../api/client";
import { AuthProvider } from "../context/AuthProvider";
import { EventsPage } from "./EventsPage";

const sampleEvents = [
  {
    id: 1,
    code: "CNRT-101",
    name: "Rock Night Live",
    venue: "Grand Arena",
    category: "concert",
    dateTime: "2099-06-15T18:00:00.000Z",
    price: 500,
    seats: 20,
  },
  {
    id: 2,
    code: "CONF-202",
    name: "Sold Out Tech Conf",
    venue: "Convention Center",
    category: "conference",
    dateTime: "2099-07-10T09:00:00.000Z",
    price: 1200,
    seats: 0,
  },
  {
    id: 3,
    code: "SPRT-303",
    name: "Already Started Match",
    venue: "City Stadium",
    category: "sports",
    dateTime: "2020-01-01T10:00:00.000Z",
    price: 300,
    seats: 50,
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

function renderEvents() {
  saveSession({
    token: "user-jwt",
    user: { id: 1, name: "Alice", email: "alice@example.com", role: "USER" },
  });
  return render(
    <MemoryRouter>
      <AuthProvider>
        <EventsPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("EventsPage", () => {
  it("lists events and disables booking when sold out or already started", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(sampleEvents)));

    renderEvents();

    expect(await screen.findByText("Rock Night Live")).toBeInTheDocument();
    expect(screen.getByText("Sold Out Tech Conf")).toBeInTheDocument();
    expect(screen.getByText("Already Started Match")).toBeInTheDocument();

    const bookButtons = screen.getAllByRole("button", {
      name: /book tickets|sold out|event started/i,
    });
    expect(bookButtons[0]).toHaveTextContent("Book tickets");
    expect(bookButtons[0]).toBeEnabled();

    expect(bookButtons[1]).toHaveTextContent("Sold out");
    expect(bookButtons[1]).toBeDisabled();

    expect(bookButtons[2]).toHaveTextContent("Event started");
    expect(bookButtons[2]).toBeDisabled();
  });

  it("queries /api/events/search with active filters and resets cleanly", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(sampleEvents))
      .mockResolvedValueOnce(jsonResponse([sampleEvents[0]]))
      .mockResolvedValueOnce(jsonResponse(sampleEvents));
    vi.stubGlobal("fetch", fetchMock);

    renderEvents();
    await screen.findByText("Rock Night Live");

    await user.type(screen.getByLabelText(/event name/i), "Rock");
    await user.type(screen.getByLabelText(/max ₹/i), "800");
    await user.click(screen.getByRole("button", { name: /^search$/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/events/search?name=Rock&maxPrice=800",
        expect.any(Object),
      );
    });
    expect(screen.queryByText("Sold Out Tech Conf")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^reset$/i }));
    expect(await screen.findByText("Sold Out Tech Conf")).toBeInTheDocument();
  });

  it("books tickets, updates available seats, and shows confirmation banner", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([sampleEvents[0]]))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            id: 99,
            userId: 1,
            eventId: 1,
            tickets: 3,
            totalPrice: 1500,
            status: "CONFIRMED",
            eventName: "Rock Night Live",
          },
          201,
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderEvents();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /book tickets/i }));

    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /increase/i }));
    await user.click(within(dialog).getByRole("button", { name: /increase/i }));
    expect(within(dialog).getByText("₹1,500")).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole("button", { name: /confirm booking/i }),
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      /booking confirmed/i,
    );
    expect(screen.getByText(/17 seats available/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/events/1/book",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ tickets: 3 }),
      }),
    );
  });

  it("shows backend booking conflict errors inside the dialog", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([sampleEvents[0]]))
      .mockResolvedValueOnce(
        jsonResponse({ error: "Seats were just taken, please try again" }, 409),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderEvents();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /book tickets/i }));
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /seats were just taken/i,
    );
  });
});
