const SESSION_KEY = "eventra_user";
let inMemorySession = null;

/**
 * HTTP error raised by the API client so UI forms can display the exact
 * backend validation or conflict message and inspect the status code.
 */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let unauthorizedHandler = null;

/** Registers a callback invoked whenever an authenticated request receives 401. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function loadSession() {
  if (inMemorySession) return inMemorySession;
  try {
    const user = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    if (!user?.id || !user?.role) return null;
    inMemorySession = { user };
    return inMemorySession;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  inMemorySession = session?.user ? { user: session.user } : null;
  if (inMemorySession) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session.user));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

export function clearSession() {
  inMemorySession = null;
  sessionStorage.removeItem(SESSION_KEY);
}

function getBaseUrl() {
  const configured = import.meta.env?.VITE_API_URL || "";
  return configured.replace(/\/+$/, "");
}

/**
 * Performs a JSON request against the backend API.
 * Sends authentication cookies and notifies the auth layer on 401.
 */
export async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers?.get?.("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.json?.().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      clearSession();
      unauthorizedHandler?.();
    }
    const message = payload?.error || `Request failed (${response.status})`;
    throw new ApiError(response.status, message);
  }

  return payload;
}

export const authApi = {
  register: (data) =>
    request("/api/auth/register", { method: "POST", body: data, auth: false }),
  login: (credentials) =>
    request("/api/auth/login", { method: "POST", body: credentials, auth: false }),
  me: () => request("/api/auth/me", { method: "GET" }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
};

export const eventsApi = {
  list: () => request("/api/events"),
  search: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        query.set(key, String(value).trim());
      }
    });
    const qs = query.toString();
    return request(qs ? `/api/events/search?${qs}` : "/api/events");
  },
  create: (data) => request("/api/events", { method: "POST", body: data }),
  update: (id, data) => request(`/api/events/${id}`, { method: "PUT", body: data }),
  remove: (id) => request(`/api/events/${id}`, { method: "DELETE" }),
  addSeats: (id, seats) =>
    request(`/api/events/${id}/add-seats`, { method: "POST", body: { seats } }),
  book: (id, tickets) =>
    request(`/api/events/${id}/book`, { method: "POST", body: { tickets } }),
};

export const bookingsApi = {
  listMine: () => request("/api/bookings/me"),
  cancel: (id) => request(`/api/bookings/${id}/cancel`, { method: "POST" }),
};
