import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { saveSession } from "../api/client";
import { AuthProvider } from "../context/AuthProvider";
import { AdminPage } from "./AdminPage";

const existingEvent = {
  id: 1,
  code: "CNRT-101",
  name: "Rock Night Live",
  venue: "Grand Arena",
  category: "concert",
  dateTime: "2099-06-15T18:00:00.000Z",
  price: 500,
  seats: 40,
};

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
  };
}

function renderAdmin() {
  saveSession({
    token: "admin-jwt",
    user: { id: 9, name: "Admin", email: "admin@example.com", role: "ADMIN" },
  });
  return render(
    <MemoryRouter>
      <AuthProvider>
        <AdminPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("AdminPage", () => {
  it("creates a new event and adds it to the table", async () => {
    const user = userEvent.setup();
    const createdEvent = {
      id: 2,
      code: "CONF-500",
      name: "React India",
      venue: "Goa Hall",
      category: "conference",
      dateTime: "2099-09-20T10:00:00.000Z",
      price: 1500,
      seats: 200,
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([existingEvent]))
      .mockResolvedValueOnce(jsonResponse(createdEvent, 201));
    vi.stubGlobal("fetch", fetchMock);

    renderAdmin();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /^add event$/i }));
    const dialog = screen.getByRole("dialog");

    await user.type(within(dialog).getByLabelText(/event code/i), "CONF-500");
    await user.selectOptions(
      within(dialog).getByLabelText(/category/i),
      "conference",
    );
    await user.type(within(dialog).getByLabelText(/event name/i), "React India");
    await user.type(within(dialog).getByLabelText(/venue/i), "Goa Hall");
    await user.type(
      within(dialog).getByLabelText(/date and time/i),
      "2099-09-20T10:00",
    );
    await user.type(within(dialog).getByLabelText(/ticket price/i), "1500");
    const seatsInput = within(dialog).getByLabelText(/initial seats/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, "200");

    await user.click(
      within(dialog).getByRole("button", { name: /create event/i }),
    );

    expect(await screen.findByText("React India")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/created "react india"/i);
  });

  it("edits an event without exposing initial seats input", async () => {
    const user = userEvent.setup();
    const updatedEvent = { ...existingEvent, name: "Rock Night Reloaded" };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([existingEvent]))
      .mockResolvedValueOnce(jsonResponse(updatedEvent));
    vi.stubGlobal("fetch", fetchMock);

    renderAdmin();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /^edit$/i }));
    const dialog = screen.getByRole("dialog");

    expect(
      within(dialog).queryByLabelText(/initial seats/i),
    ).not.toBeInTheDocument();

    const nameInput = within(dialog).getByLabelText(/event name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Rock Night Reloaded");
    await user.click(
      within(dialog).getByRole("button", { name: /save changes/i }),
    );

    expect(await screen.findByText("Rock Night Reloaded")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/events/1",
      expect.objectContaining({ method: "PUT" }),
    );
  });

  it("adds seats inline and updates available count", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([existingEvent]))
      .mockResolvedValueOnce(jsonResponse({ ...existingEvent, seats: 90 }));
    vi.stubGlobal("fetch", fetchMock);

    renderAdmin();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /add seats/i }));
    const input = screen.getByLabelText(/seats to add/i);
    await user.clear(input);
    await user.type(input, "50");
    await user.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/events/1/add-seats",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ seats: 50 }),
        }),
      );
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /added 50 seats/i,
    );
  });

  it("deletes an event after inline confirmation", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([existingEvent]))
      .mockResolvedValueOnce({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);

    renderAdmin();
    await screen.findByText("Rock Night Live");

    await user.click(screen.getByRole("button", { name: /^delete$/i }));
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.queryByText("Rock Night Live")).not.toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/events/1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
